/** Solid features: extrude, revolve, sweep, thicken, booleans, edge treatments,
 *  patterns and construction planes. Lengths are in ONSHAPE_LENGTH_UNIT, angles degrees. */

import { unitDefault, unitName } from "../units.js";
import { z } from "zod";

import {
  buildBoolean,
  buildBooleanUnion,
  buildChamfer,
  buildCircularPattern,
  buildDraft,
  buildExtrude,
  buildFillet,
  buildHelix,
  buildLinearPattern,
  buildLoft,
  buildMirror,
  buildOffsetPlane,
  buildRevolve,
  buildRevolveAxis,
  buildShell,
  buildConstructionPlane,
  buildDeleteBodies,
  buildIntersectionCurve,
  buildFill,
  buildBoundarySurface,
  buildWrap,
  buildSplit,
  buildSweep,
  buildThicken,
} from "../builders/features.js";
import { addPartStudioFeature } from "./feature-helpers.js";
import {
  nameShape,
  operationShape,
  selectionFrom,
  selectionShape,
  targetShape,
  validateShape,
} from "./shapes.js";
import type { ToolDef } from "./types.js";

const base = { ...targetShape, ...validateShape };

/** How far an extrude or hole goes, shared by both tools. */
const extrudeEndShape = {
  end_type: z
    .enum(["BLIND", "SYMMETRIC", "THROUGH_ALL"])
    .optional()
    .describe(
      "BLIND goes `depth` along the sketch normal (default); SYMMETRIC goes `depth` in total, half each side of the " +
        "sketch plane; THROUGH_ALL goes past every body and ignores `depth`.",
    ),
  opposite: z.boolean().optional().describe("Go against the sketch normal instead of along it. Not with SYMMETRIC."),
};

export const featureTools: ToolDef[] = [
  {
    name: "onshape_extrude",
    title: "Extrude a sketch",
    description:
      "Extrude the closed regions of a sketch into a solid. op=NEW makes a body, ADD merges into existing bodies, " +
      "REMOVE cuts them, INTERSECT keeps the overlap. end_type picks blind, symmetric or through-all; opposite " +
      "flips the direction.",
    inputSchema: {
      ...base,
      name: nameShape("Extrude"),
      sketch: z.string().min(1).describe("Feature id of the sketch to extrude."),
      depth: z
        .number()
        .optional()
        .describe(`Extrusion depth in ${unitName()}; the total depth when symmetric. Required unless THROUGH_ALL or depth_variable.`),
      depth_variable: z.string().optional().describe("Use a Part Studio variable (by name) for the depth instead."),
      ...extrudeEndShape,
      op: operationShape,
    },
    handler: (args, ctx) =>
      addPartStudioFeature(ctx, args, () =>
        buildExtrude({
          name: args.name ?? "Extrude",
          sketchFeatureId: args.sketch,
          depth: args.depth,
          operationType: args.op ?? "NEW",
          depthVariable: args.depth_variable,
          end: args.end_type,
          opposite: args.opposite,
        }),
      ),
  },
  {
    name: "onshape_loft",
    title: "Loft between sketch sections",
    description:
      "Loft a solid through two or more closed sketch regions, in the order given. This is the tool for a profile " +
      "that changes along a span (a twisted, tapered blade, a duct transition): sketch each section on its own " +
      "plane, then loft them. op=NEW makes a body, ADD merges, REMOVE cuts, INTERSECT keeps the overlap.",
    inputSchema: {
      ...base,
      name: nameShape("Loft"),
      sections: z
        .array(z.string().min(1))
        .min(2)
        .describe("Feature ids of the sketch sections, in loft order (root first)."),
      op: operationShape,
      guides: z
        .array(z.string().min(1))
        .optional()
        .describe(
          "Guide curves as geometry ids (edges or curves from onshape_get_body_details). Each guide must " +
            "touch every section. Sketch-region guides are not accepted by the loft spec.",
        ),
      start_condition: z
        .enum(["default", "normal_to_profile", "tangent_to_profile", "match_tangent", "match_curvature"])
        .optional()
        .describe("Condition at the first section (default: default)."),
      end_condition: z
        .enum(["default", "normal_to_profile", "tangent_to_profile", "match_tangent", "match_curvature"])
        .optional()
        .describe("Condition at the last section (default: default)."),
      start_magnitude: z.number().optional().describe("Strength of the start condition (default 1)."),
      end_magnitude: z.number().optional().describe("Strength of the end condition (default 1)."),
      match_connections: z
        .boolean()
        .optional()
        .describe("Pair the sections' vertices explicitly instead of in order — removes unintended twist."),
      show_isocurves: z.boolean().optional().describe("Show isocurves (a display aid; harmless)."),
    },
    handler: (args, ctx) =>
      addPartStudioFeature(ctx, args, () =>
        buildLoft({
          name: args.name ?? "Loft",
          sectionFeatureIds: args.sections,
          operationType: args.op ?? "NEW",
          guideIds: args.guides,
          startCondition: args.start_condition?.toUpperCase(),
          endCondition: args.end_condition?.toUpperCase(),
          startMagnitude: args.start_magnitude,
          endMagnitude: args.end_magnitude,
          matchConnections: args.match_connections,
          showIsocurves: args.show_isocurves,
        }),
      ),
  },
  {
    name: "onshape_hole",
    title: "Cut a hole",
    description:
      "Extrude a sketch as a cut (op=REMOVE). Sketch a circle first, then cut it through the body: end_type " +
      "THROUGH_ALL needs no depth. A sketch on a body's face points out of the body, so pass opposite to cut into it.",
    inputSchema: {
      ...base,
      name: nameShape("Hole"),
      sketch: z.string().min(1).describe("Feature id of the sketch to cut with."),
      depth: z
        .number()
        .optional()
        .describe(`Cut depth in ${unitName()}; the total depth when symmetric. Required unless THROUGH_ALL or depth_variable.`),
      depth_variable: z.string().optional().describe("Use a Part Studio variable for the depth."),
      ...extrudeEndShape,
    },
    handler: (args, ctx) =>
      addPartStudioFeature(ctx, args, () =>
        buildExtrude({
          name: args.name ?? "Hole",
          sketchFeatureId: args.sketch,
          depth: args.depth,
          operationType: "REMOVE",
          depthVariable: args.depth_variable,
          end: args.end_type,
          opposite: args.opposite,
        }),
      ),
  },
  {
    name: "onshape_thicken",
    title: "Thicken a sketch",
    description: "Give a sketch region a wall thickness instead of a solid depth.",
    inputSchema: {
      ...base,
      name: nameShape("Thicken"),
      sketch: z.string().min(1).describe("Feature id of the sketch to thicken."),
      thickness: z.number().positive().describe(`Thickness in ${unitName()}.`),
      thickness_variable: z.string().optional().describe("Use a Part Studio variable for the thickness."),
      midplane: z.boolean().optional().describe("Grow symmetrically about the sketch plane."),
      opposite: z.boolean().optional().describe("Thicken in the opposite direction."),
      op: operationShape,
    },
    handler: (args, ctx) =>
      addPartStudioFeature(ctx, args, () =>
        buildThicken({
          name: args.name ?? "Thicken",
          sketchFeatureId: args.sketch,
          thickness: args.thickness,
          operationType: args.op ?? "NEW",
          thicknessVariable: args.thickness_variable,
          midplane: args.midplane,
          opposite: args.opposite,
        }),
      ),
  },
  {
    name: "onshape_revolve",
    title: "Revolve a sketch",
    description:
      "Revolve a sketch profile around an axis. With no axis given, the sketch's own construction line is used " +
      "(see onshape_sketch_circle_axis); otherwise pass axis_ids or an axis query.",
    inputSchema: {
      ...base,
      name: nameShape("Revolve"),
      sketch: z.string().min(1).describe("Feature id of the sketch holding the profile."),
      angle: z.number().optional().describe("Revolve angle in degrees (default 360)."),
      axis_ids: z.array(z.string()).optional().describe("Deterministic ids of the axis entity."),
      axis: z.string().optional().describe("FeatureScript query selecting the axis."),
      type: z.enum(["FULL", "BLIND"]).optional().describe("FULL revolves all the way around (default FULL when an axis is given)."),
      op: operationShape,
    },
    handler: (args, ctx) =>
      addPartStudioFeature(ctx, args, () => {
        const name = args.name ?? "Revolve";
        const operationType = args.op ?? "NEW";
        const angle = args.angle ?? 360;
        if (args.axis_ids?.length || args.axis) {
          return buildRevolveAxis({
            name,
            sketchFeatureId: args.sketch,
            axisIds: args.axis_ids,
            axisQuery: args.axis,
            operationType,
            revolveType: args.type ?? "FULL",
            angle,
          });
        }
        return buildRevolve({ name, sketchFeatureId: args.sketch, angle, operationType });
      }),
  },
  {
    name: "onshape_sweep",
    title: "Sweep a profile along a path",
    description:
      "Sweep the closed regions of one sketch along the edges of another. twist rotates the profile as it " +
      "travels — that is how a blade's pitch is modelled without a chain of loft sections.",
    inputSchema: {
      ...base,
      name: nameShape("Sweep"),
      profile: z.string().min(1).describe("Feature id of the profile sketch."),
      path: z.string().min(1).optional().describe("Feature id of the path sketch."),
      path_feature: z
        .string()
        .min(1)
        .optional()
        .describe("Feature id of a curve-producing feature (helix, projected/composite curve) used as the path."),
      op: operationShape,
      twist_type: z
        .enum(["turns", "angle", "pitch"])
        .optional()
        .describe("Twist input: total revolutions, degrees at the end, or axial distance per revolution."),
      turns: z.number().optional().describe("Total revolutions, for twist_type=turns (default 1)."),
      angle: z.number().optional().describe("Degrees at the end of the path, for twist_type=angle."),
      pitch: z.number().optional().describe(`Axial distance per revolution in ${unitName()}, for twist_type=pitch.`),
      ccw: z.boolean().optional().describe("Twist counter-clockwise (default true)."),
      profile_control: z
        .enum(["none", "keep_orientation", "lock_faces", "lock_direction"])
        .optional()
        .describe("How the profile follows the path (default none)."),
      lock_faces: z.array(z.string()).optional().describe("Face ids for profile_control=lock_faces."),
      lock_direction: z.array(z.string()).optional().describe("Direction ids for profile_control=lock_direction."),
      scale: z.number().optional().describe("Scale factor applied along the path."),
      extend_to_full_path: z.boolean().optional().describe("Extend the sweep to the whole path."),
    },
    handler: (args, ctx) =>
      addPartStudioFeature(ctx, args, () =>
        buildSweep({
          name: args.name ?? "Sweep",
          profileSketchFeatureId: args.profile,
          pathSketchFeatureId: args.path,
          pathFeatureId: args.path_feature,
          operationType: args.op ?? "NEW",
          twist: args.twist_type
            ? {
                type: args.twist_type.toUpperCase() as "TURNS" | "ANGLE" | "PITCH",
                turns: args.turns,
                angle: args.angle,
                pitch: args.pitch,
                ccw: args.ccw,
              }
            : undefined,
          profileControl: args.profile_control
            ? (args.profile_control.toUpperCase() as "NONE" | "KEEP_ORIENTATION" | "LOCK_FACES" | "LOCK_DIRECTION")
            : undefined,
          lockFaceIds: args.lock_faces,
          lockDirectionIds: args.lock_direction,
          scale: args.scale,
          extendToFullPath: args.extend_to_full_path,
        }),
      ),
  },
  {
    name: "onshape_helix",
    title: "Helix curve",
    description:
      "The native Helix feature: a helix around a cylindrical/conical face, an axis, or a circular edge. " +
      "Use it as a sweep path or to place blade sections along a pitch line.",
    inputSchema: {
      ...base,
      name: nameShape("Helix"),
      axis_type: z
        .enum(["surface", "axis", "circle"])
        .optional()
        .describe("What the helix wraps around (default surface: a cylindrical or conical face)."),
      entities: z.array(z.string()).describe("Face ids (surface), axis ids (axis) or edge ids (circle)."),
      entity_query: z.string().optional().describe("FeatureScript query instead of explicit ids."),
      path_type: z
        .enum(["turns", "pitch", "turns_pitch"])
        .optional()
        .describe("How the helix is specified (default turns)."),
      start_type: z.enum(["start_angle", "start_point"]).optional().describe("Start condition (default start_angle)."),
      start_angle: z.number().optional().describe("Start angle in degrees."),
      start_point: z.array(z.string()).optional().describe("Vertex ids for start_type=start_point."),
      end_type: z.enum(["height", "end_point"]).optional().describe("End condition (default height)."),
      height: z.number().optional().describe(`Helix height in ${unitName()} (default ${unitDefault(25, 1)}).`),
      end_point: z.array(z.string()).optional().describe("Vertex ids for end_type=end_point."),
      revolutions: z.number().optional().describe("Number of turns (default 4)."),
      pitch: z.number().optional().describe(`Axial distance per revolution in ${unitName()}.`),
      handedness: z.enum(["cw", "ccw"]).optional().describe("Turn direction (default cw)."),
      opposite_direction: z.boolean().optional().describe("Flip the helix direction."),
    },
    handler: (args, ctx) =>
      addPartStudioFeature(ctx, args, () =>
        buildHelix({
          name: args.name ?? "Helix",
          axisType: args.axis_type ? (args.axis_type.toUpperCase() as "SURFACE" | "AXIS" | "CIRCLE") : undefined,
          entityIds: args.entities,
          entityQuery: args.entity_query,
          pathType: args.path_type ? (args.path_type.toUpperCase() as "TURNS" | "PITCH" | "TURNS_PITCH") : undefined,
          startType: args.start_type ? (args.start_type.toUpperCase() as "START_ANGLE" | "START_POINT") : undefined,
          startAngle: args.start_angle,
          startPointIds: args.start_point,
          endType: args.end_type ? (args.end_type.toUpperCase() as "HEIGHT" | "END_POINT") : undefined,
          height: args.height,
          endPointIds: args.end_point,
          revolutions: args.revolutions,
          pitch: args.pitch,
          handedness: args.handedness ? (args.handedness.toUpperCase() as "CW" | "CCW") : undefined,
          oppositeDirection: args.opposite_direction,
        }),
      ),
  },
  {
    name: "onshape_split",
    title: "Split bodies with a plane or surface",
    description:
      "Split parts along a construction plane (or any surface). Targets are body ids from " +
      "onshape_get_body_details; the tool is named by the feature that made the plane, because a bare plane id " +
      "is ignored and the split then does nothing.",
    inputSchema: {
      ...base,
      name: nameShape("Split"),
      targets: z.array(z.string().min(1)).min(1).describe("Body ids from onshape_get_body_details."),
      tool_feature: z.string().min(1).describe("Feature id of the plane or surface to split with."),
      keep_tools: z.boolean().optional().describe("Keep the tool body (default false)."),
      keep_both_sides: z.boolean().optional().describe("Keep both halves (default true)."),
      split_type: z.enum(["part", "face"]).optional().describe("Split parts (default) or faces."),
    },
    handler: (args, ctx) =>
      addPartStudioFeature(ctx, args, () =>
        buildSplit({
          name: args.name ?? "Split",
          targetIds: args.targets,
          toolFeature: args.tool_feature,
          keepTools: args.keep_tools,
          keepBothSides: args.keep_both_sides,
          splitType: args.split_type ? (args.split_type.toUpperCase() as "PART" | "FACE") : undefined,
        }),
      ),
  },
  {
    name: "onshape_wrap",
    title: "Wrap faces onto another face",
    description:
      "Project faces or curves onto a target face and add, remove or create material — the emboss/deboss tool. " +
      "Source faces come from onshape_get_body_details; the destination is usually a cylindrical or curved face.",
    inputSchema: {
      ...base,
      name: nameShape("Wrap"),
      source: z.array(z.string().min(1)).min(1).describe("Face (or curve) ids to wrap."),
      destination: z.array(z.string().min(1)).min(1).describe("Face ids to wrap onto."),
      op: operationShape,
      result_type: z.enum(["solid", "surface"]).optional().describe("Wrap faces (solid, default) or curves (surface)."),
      thickness: z.number().optional().describe(`Thickness in ${unitName()} for solid wraps.`),
      angle: z.number().optional().describe("Rotation of the wrapped pattern in degrees."),
      flip_alignment: z.boolean().optional().describe("Flip the wrap alignment."),
      trim: z.boolean().optional().describe("Trim the wrapped result to the destination."),
      opposite_direction: z.boolean().optional().describe("Wrap to the opposite side."),
      scope: z.boolean().optional().describe("Merge the result with the bodies it touches (default true). Without scope an ADD/REMOVE wrap has no target and silently does nothing."),
      boolean_scope: z.array(z.string()).optional().describe("Body ids the boolean should act on, instead of merging with all."),
    },
    handler: (args, ctx) =>
      addPartStudioFeature(ctx, args, () =>
        buildWrap({
          name: args.name ?? "Wrap",
          sourceIds: args.source,
          destinationIds: args.destination,
          operationType: args.op ?? "ADD",
          resultType: args.result_type ? (args.result_type.toUpperCase() as "SOLID" | "SURFACE") : undefined,
          thickness: args.thickness,
          angle: args.angle,
          flipAlignment: args.flip_alignment,
          trim: args.trim,
          oppositeDirection: args.opposite_direction,
          defaultScope: args.scope,
          booleanScopeIds: args.boolean_scope,
        }),
      ),
  },
  {
    name: "onshape_fill",
    title: "Fill a hole with a surface",
    description:
      "Build a surface over a boundary of edges. Each group of edges carries its own continuity (G0/G1/G2); " +
      "the groups together must close the hole.",
    inputSchema: {
      ...base,
      name: nameShape("Fill"),
      edges: z
        .array(
          z.object({
            ids: z.array(z.string().min(1)).min(1).describe("Edge ids for this side of the boundary."),
            continuity: z.enum(["G0", "G1", "G2"]).optional().describe("Continuity at these edges (default G0)."),
          }),
        )
        .min(1)
        .describe("Boundary edge groups."),
      op: z.enum(["new", "add"]).optional().describe("New surface or add to an existing one."),
      merge: z.boolean().optional().describe("Merge the patch into the solid bodies it touches (default false: a separate surface body)."),
      constraint_mode: z.enum(["precise", "sampled"]).optional().describe("How the surface is fitted."),
      guides: z.array(z.string().min(1)).optional().describe("Guide edge ids."),
    },
    handler: (args, ctx) =>
      addPartStudioFeature(ctx, args, () =>
        buildFill({
          name: args.name ?? "Fill",
          edgeGroups: args.edges.map((group: { ids: string[]; continuity?: "G0" | "G1" | "G2" }) => ({ ids: group.ids, continuity: group.continuity })),
          operationType: args.op ? (args.op.toUpperCase() as "NEW" | "ADD") : undefined,
          constraintMode: args.constraint_mode ? (args.constraint_mode.toUpperCase() as "PRECISE" | "SAMPLED") : undefined,
          guideIds: args.guides,
          merge: args.merge,
        }),
      ),
  },
  {
    name: "onshape_boundary_surface",
    title: "Boundary surface",
    description:
      "Fit one surface to a four-sided boundary: U profiles in one direction, V profiles in the other, each with its " +
      "own continuity condition and magnitude. Better behaved than a loose loft for freeform patches.",
    inputSchema: {
      ...base,
      name: nameShape("Boundary surface"),
      u_profiles: z
        .array(
          z.object({
            ids: z.array(z.string().min(1)).min(1),
            condition: z.enum(["default", "normal_to_profile", "tangent_to_profile", "match_tangent", "match_curvature"]).optional(),
            magnitude: z.number().optional(),
            reference: z.array(z.string()).optional().describe("Face ids the tangency or curvature condition matches (match_tangent, match_curvature)."),
          }),
        )
        .min(1)
        .describe("Curves running in the U direction."),
      v_profiles: z
        .array(
          z.object({
            ids: z.array(z.string().min(1)).min(1),
            condition: z.enum(["default", "normal_to_profile", "tangent_to_profile", "match_tangent", "match_curvature"]).optional(),
            magnitude: z.number().optional(),
            reference: z.array(z.string()).optional().describe("Face ids the tangency or curvature condition matches (match_tangent, match_curvature)."),
          }),
        )
        .min(1)
        .describe("Curves running in the V direction."),
      op: z.enum(["new", "add"]).optional().describe("New surface or add to an existing one."),
      show_isocurves: z.boolean().optional().describe("Show isocurves (display aid)."),
    },
    handler: (args, ctx) =>
      addPartStudioFeature(ctx, args, () =>
        buildBoundarySurface({
          name: args.name ?? "Boundary surface",
          uProfiles: args.u_profiles.map((p: { ids: string[]; condition?: string; magnitude?: number; reference?: string[] }) => ({
            ids: p.ids,
            condition: p.condition ? (p.condition.toUpperCase() as "NONE" | "NORMAL_TO_PROFILE" | "TANGENT_TO_PROFILE" | "MATCH_TANGENT" | "MATCH_CURVATURE") : undefined,
            referenceIds: p.reference,
            magnitude: p.magnitude,
          })),
          vProfiles: args.v_profiles.map((p: { ids: string[]; condition?: string; magnitude?: number; reference?: string[] }) => ({
            ids: p.ids,
            condition: p.condition ? (p.condition.toUpperCase() as "NONE" | "NORMAL_TO_PROFILE" | "TANGENT_TO_PROFILE" | "MATCH_TANGENT" | "MATCH_CURVATURE") : undefined,
            referenceIds: p.reference,
            magnitude: p.magnitude,
          })),
          operationType: args.op ? (args.op.toUpperCase() as "NEW" | "ADD") : undefined,
          showIsocurves: args.show_isocurves,
        }),
      ),
  },
  {
    name: "onshape_fillet",
    title: "Fillet edges",
    description:
      "Round the selected edges. Name the edges with one of: edges (ids), query (FeatureScript), feature (every edge " +
      "that feature made), all, or circular.",
    inputSchema: {
      ...base,
      ...selectionShape,
      name: nameShape("Fillet"),
      radius: z.number().positive().optional().describe(`Fillet radius in ${unitName()} (default ${unitDefault(2.5, 0.1)}).`),
      radius_variable: z.string().optional().describe("Use a Part Studio variable for the radius."),
      type: z.enum(["EDGE", "FULL_ROUND"]).optional().describe("Fillet type (default EDGE)."),
    },
    handler: (args, ctx) =>
      addPartStudioFeature(ctx, args, () =>
        buildFillet({
          name: args.name ?? "Fillet",
          radius: args.radius,
          radiusVariable: args.radius_variable,
          filletType: args.type,
          ...selectionFrom(args),
        }),
      ),
  },
  {
    name: "onshape_chamfer",
    title: "Chamfer edges",
    description: "Bevel the selected edges. Selection works exactly as for onshape_fillet.",
    inputSchema: {
      ...base,
      ...selectionShape,
      name: nameShape("Chamfer"),
      width: z.number().positive().optional().describe(`Chamfer width in ${unitName()} (default ${unitDefault(2.5, 0.1)}).`),
      width_variable: z.string().optional().describe("Use a Part Studio variable for the width."),
      type: z
        .enum(["EQUAL_OFFSETS", "TWO_OFFSETS", "OFFSET_ANGLE"])
        .optional()
        .describe("Chamfer type (default EQUAL_OFFSETS)."),
      angle: z.number().optional().describe("Angle in degrees, for type=OFFSET_ANGLE."),
    },
    handler: (args, ctx) =>
      addPartStudioFeature(ctx, args, () =>
        buildChamfer({
          name: args.name ?? "Chamfer",
          width: args.width,
          widthVariable: args.width_variable,
          chamferType: args.type,
          angle: args.angle,
          ...selectionFrom(args),
        }),
      ),
  },
  {
    name: "onshape_shell",
    title: "Shell a body",
    description: "Hollow the body out to a wall thickness, removing the selected faces to open it.",
    inputSchema: {
      ...base,
      name: nameShape("Shell"),
      thickness: z.number().positive().optional().describe(`Wall thickness in ${unitName()} (default ${unitDefault(3, 0.125)}).`),
      thickness_variable: z.string().optional().describe("Use a Part Studio variable for the thickness."),
      faces: z.array(z.string()).optional().describe("Deterministic ids of faces to remove."),
      query: z.string().optional().describe("FeatureScript query selecting the faces to remove."),
      outward: z.boolean().optional().describe("Thicken outward instead of inward."),
    },
    handler: (args, ctx) =>
      addPartStudioFeature(ctx, args, () =>
        buildShell({
          name: args.name ?? "Shell",
          thickness: args.thickness,
          thicknessVariable: args.thickness_variable,
          faceIds: args.faces,
          queryString: args.query,
          inward: !args.outward,
        }),
      ),
  },
  {
    name: "onshape_draft",
    title: "Draft faces",
    description: "Taper faces away from a neutral plane — the usual requirement for moulded or cast parts.",
    inputSchema: {
      ...base,
      name: nameShape("Draft"),
      neutral: z.string().optional().describe("FeatureScript query selecting the neutral plane or face."),
      faces: z.string().optional().describe("FeatureScript query selecting the faces to draft."),
      neutral_face_id: z.string().optional().describe("Deterministic id of the neutral face (alternative to `neutral`)."),
      face_ids: z.array(z.string()).optional().describe("Deterministic ids of the faces to draft (alternative to `faces`)."),
      angle: z.number().optional().describe("Draft angle in degrees (default 3)."),
      opposite_direction: z.boolean().optional().describe("Draft the other way (inward on a normal prism)."),
    },
    handler: (args, ctx) =>
      addPartStudioFeature(ctx, args, () =>
        buildDraft({
          name: args.name ?? "Draft",
          angle: args.angle,
          neutralPlaneQuery: args.neutral,
          faceQuery: args.faces,
          neutralIds: args.neutral_face_id ? [args.neutral_face_id] : undefined,
          faceIds: args.face_ids,
          oppositeDirection: args.opposite_direction,
        }),
      ),
  },
  {
    name: "onshape_boolean",
    title: "Boolean bodies",
    description: "Combine bodies: UNION, SUBTRACTION or INTERSECTION. Subtraction also needs the targets query.",
    inputSchema: {
      ...base,
      name: nameShape("Boolean"),
      op: z.enum(["UNION", "SUBTRACTION", "INTERSECTION"]).optional().describe("Boolean operation (default UNION)."),
      tool_ids: z.array(z.string()).optional().describe("Deterministic ids of the tool bodies."),
      tools: z.string().optional().describe("FeatureScript query selecting the tool bodies."),
      targets: z.string().optional().describe("FeatureScript query selecting the target bodies (SUBTRACTION)."),
      keep_tools: z.boolean().optional().describe("Keep the tool bodies after the operation."),
    },
    handler: (args, ctx) =>
      addPartStudioFeature(ctx, args, () =>
        buildBoolean({
          name: args.name ?? "Boolean",
          operationType: args.op ?? "UNION",
          toolIds: args.tool_ids,
          toolsQuery: args.tools,
          targetsQuery: args.targets,
          keepTools: args.keep_tools,
        }),
      ),
  },
  {
    name: "onshape_boolean_union",
    title: "Union every body",
    description: "Merge all modifiable solid bodies into one. The usual cleanup before exporting a single part.",
    inputSchema: { ...base, name: nameShape("Union bodies") },
    handler: (args, ctx) => addPartStudioFeature(ctx, args, () => buildBooleanUnion(args.name ?? "Union bodies")),
  },
  {
    name: "onshape_mirror",
    title: "Mirror geometry",
    description: "Mirror parts, bodies or faces across a plane.",
    inputSchema: {
      ...base,
      name: nameShape("Mirror"),
      entities: z.string().min(1).describe("FeatureScript query selecting what to mirror."),
      type: z.enum(["PART", "FACE", "FEATURE"]).optional().describe("What kind of thing is being mirrored (default PART)."),
      plane_ids: z.array(z.string()).optional().describe("Deterministic id of the mirror plane, e.g. JCC for Front."),
      plane_query: z.string().optional().describe("FeatureScript query selecting the mirror plane."),
    },
    handler: (args, ctx) =>
      addPartStudioFeature(ctx, args, () =>
        buildMirror({
          name: args.name ?? "Mirror",
          patternType: args.type,
          entitiesQuery: args.entities,
          mirrorPlaneIds: args.plane_ids,
          mirrorPlaneQuery: args.plane_query,
        }),
      ),
  },
  {
    name: "onshape_linear_pattern",
    title: "Linear pattern",
    description: "Repeat geometry along a direction, at a fixed spacing.",
    inputSchema: {
      ...base,
      name: nameShape("Linear Pattern"),
      entities: z.string().min(1).describe("FeatureScript query selecting what to pattern."),
      type: z.enum(["PART", "FACE", "FEATURE"]).optional().describe("What kind of thing is patterned (default PART)."),
      direction_ids: z.array(z.string()).optional().describe("Deterministic id of an edge giving the direction."),
      direction: z.string().optional().describe("FeatureScript query selecting the direction entity."),
      distance: z.number().describe(`Spacing between instances, in ${unitName()}.`),
      count: z.number().int().min(2).describe("Total number of instances, including the original."),
      opposite: z.boolean().optional().describe("Pattern in the opposite direction."),
    },
    handler: (args, ctx) =>
      addPartStudioFeature(ctx, args, () =>
        buildLinearPattern({
          name: args.name ?? "Linear Pattern",
          patternType: args.type,
          entitiesQuery: args.entities,
          directionIds: args.direction_ids,
          directionQuery: args.direction,
          distance: args.distance,
          instanceCount: args.count,
          opposite: args.opposite,
        }),
      ),
  },
  {
    name: "onshape_circular_pattern",
    title: "Circular pattern",
    description: "Repeat geometry around an axis.",
    inputSchema: {
      ...base,
      name: nameShape("Circular Pattern"),
      entities: z.string().min(1).describe("FeatureScript query selecting what to pattern."),
      type: z.enum(["PART", "FACE", "FEATURE"]).optional().describe("What kind of thing is patterned (default PART)."),
      axis_ids: z.array(z.string()).optional().describe("Deterministic id of the axis entity."),
      axis: z.string().optional().describe("FeatureScript query selecting the axis."),
      count: z.number().int().min(2).describe("Total number of instances, including the original."),
      angle: z.number().optional().describe("Total angle covered, degrees (default 360)."),
      equal_spacing: z.boolean().optional().describe("Space instances evenly over the angle (default true)."),
    },
    handler: (args, ctx) =>
      addPartStudioFeature(ctx, args, () =>
        buildCircularPattern({
          name: args.name ?? "Circular Pattern",
          patternType: args.type,
          entitiesQuery: args.entities,
          axisIds: args.axis_ids,
          axisQuery: args.axis,
          instanceCount: args.count,
          angle: args.angle,
          equalSpacing: args.equal_spacing,
        }),
      ),
  },
  {
    name: "onshape_construction_plane",
    title: "Construction plane (any type)",
    description:
      "Create a construction plane the way the UI dialog does — offset, through a point, at an angle to a line, three " +
      "points, mid-plane, curve point, or tangent to a face. CURVE_POINT and TANGENT_PLANE are what a sweep along a " +
      "3D curve needs for its profile.",
    inputSchema: {
      ...base,
      name: nameShape("Plane"),
      type: z
        .enum(["offset", "plane_point", "line_angle", "line_point", "three_point", "mid_plane", "curve_point", "tangent_plane"])
        .describe("Plane type."),
      entities: z.array(z.string()).optional().describe("Ids of the base plane, curve, face or points."),
      curve_feature: z
        .string()
        .optional()
        .describe(
          "For curve_point: the feature that made the curve. The builder then supplies the curve plus its first " +
            "vertex, because Onshape rejects a curve-point plane that carries only the curve.",
        ),
      entity_query: z.string().optional().describe("FeatureScript query instead of ids."),
      offset: z.number().optional().describe(`Offset in ${unitName()} (offset type).`),
      angle: z.number().optional().describe("Angle in degrees (line_angle type)."),
      flip_normal: z.boolean().optional().describe("Flip the plane normal."),
    },
    handler: (args, ctx) =>
      addPartStudioFeature(ctx, args, () =>
        buildConstructionPlane({
          name: args.name ?? "Plane",
          type: args.type.toUpperCase() as
            | "OFFSET"
            | "PLANE_POINT"
            | "LINE_ANGLE"
            | "LINE_POINT"
            | "THREE_POINT"
            | "MID_PLANE"
            | "CURVE_POINT"
            | "TANGENT_PLANE",
          ids: args.entities,
          query: args.entity_query,
          curveFeatureId: args.curve_feature,
          offset: args.offset,
          angle: args.angle,
          flipNormal: args.flip_normal,
        }),
      ),
  },
  {
    name: "onshape_intersection_curve",
    title: "Curve where two surfaces meet",
    description:
      "Create the 3D curve of intersection between two groups of faces, then sweep along it (onshape_sweep with " +
      "path_feature). This is how a pipe that follows a surface is built without any custom feature.",
    inputSchema: {
      ...base,
      name: nameShape("Intersection curve"),
      group1: z.array(z.string().min(1)).min(1).describe("Face ids that form the first set of surfaces."),
      group2: z.array(z.string().min(1)).min(1).describe("Face ids that form the second set."),
      approximate: z.boolean().optional().describe("Approximate the result with a spline."),
    },
    handler: (args, ctx) =>
      addPartStudioFeature(ctx, args, () =>
        buildIntersectionCurve({
          name: args.name ?? "Intersection curve",
          group1: args.group1,
          group2: args.group2,
          approximate: args.approximate,
        }),
      ),
  },
  {
    name: "onshape_delete_bodies",
    title: "Delete bodies",
    description:
      "Remove bodies from the Part Studio — the clean-up after a construction body (a helix carrier, a trimming tool) " +
      "has done its job.",
    inputSchema: {
      ...base,
      name: nameShape("Delete bodies"),
      body_ids: z.array(z.string()).optional().describe("Body ids from onshape_get_body_details."),
      query: z.string().optional().describe("FeatureScript query instead of ids."),
    },
    handler: (args, ctx) =>
      addPartStudioFeature(ctx, args, () =>
        buildDeleteBodies({
          name: args.name ?? "Delete bodies",
          entityIds: args.body_ids,
          queryString: args.query,
        }),
      ),
  },
  {
    name: "onshape_offset_plane",
    title: "Create an offset plane",
    description: "Add a construction plane offset from a default plane, a face, or another plane.",
    inputSchema: {
      ...base,
      name: nameShape("Offset plane"),
      base_plane: z.enum(["Front", "Top", "Right"]).optional().describe("Default plane to offset from (default Front)."),
      base_ids: z.array(z.string()).optional().describe("Deterministic ids of the plane or face to offset from."),
      base_query: z.string().optional().describe("FeatureScript query selecting the base plane or face."),
      offset: z.number().optional().describe(`Offset distance in ${unitName()} (default ${unitDefault(25, 1)}).`),
    },
    handler: (args, ctx) =>
      addPartStudioFeature(ctx, args, () =>
        buildOffsetPlane({
          name: args.name ?? "Offset plane",
          basePlane: args.base_plane,
          basePlaneIds: args.base_ids,
          basePlaneQuery: args.base_query,
          offset: args.offset,
        }),
      ),
  },
];
