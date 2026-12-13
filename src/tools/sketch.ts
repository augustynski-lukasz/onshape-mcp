/** Sketching tools. Every coordinate is in the boundary length unit (ONSHAPE_LENGTH_UNIT). */

import { unitName } from "../units.js";
import { z } from "zod";

import { parsePoint2 } from "../builders/params.js";
import {
  buildToolRectangleSketch,
  buildCandyCanePathSketch,
  buildCircleAxisSketch,
  buildCircleSketch,
  buildLineSketch,
  buildRectangleSketch,
  buildSketchFromEntities,
  buildSlotSketch,
  buildPolygonSketch,
  buildChamferRectangleSketch,
} from "../builders/sketch.js";
import { addPartStudioFeature } from "./feature-helpers.js";
import { nameShape, point2Shape, targetShape, validateShape } from "./shapes.js";
import type { ToolDef } from "./types.js";

const planeShape = z.enum(["Front", "Top", "Right"]).optional().describe("Default plane to sketch on (default Front).");
const planeFeatureShape = z
  .string()
  .optional()
  .describe("Sketch on a face created by this feature id instead of a default plane.");

const sketchBase = { ...targetShape, plane: planeShape, plane_feature: planeFeatureShape, ...validateShape };

export const sketchTools: ToolDef[] = [
  {
    name: "onshape_sketch_rectangle",
    title: "Sketch a rectangle",
    description:
      `Add a sketch holding one closed rectangle, ready to extrude. Corners are opposite, in ${unitName()}. ` +
      "The rectangle comes dimensioned: its width and height are driving dimensions and the edges are related " +
      "(horizontal, vertical, perpendicular, parallel, coincident), so the profile stays a rectangle when a " +
      "dimension is edited. Pass width_variable/height_variable to drive a side from the Part Studio variable table.",
    inputSchema: {
      ...sketchBase,
      name: nameShape("Sketch"),
      corner1: point2Shape("First corner."),
      corner2: point2Shape("Opposite corner."),
      width_variable: z
        .string()
        .optional()
        .describe("Part Studio variable that drives the width instead of the numeric dimension."),
      height_variable: z
        .string()
        .optional()
        .describe("Part Studio variable that drives the height instead of the numeric dimension."),
      undimensioned: z
        .boolean()
        .optional()
        .describe("Leave the rectangle with bare geometry and no dimensions or relations (upstream behaviour)."),
      anchor: z
        .enum(["corner", "center"])
        .optional()
        .describe(
          "How the rectangle is tied to the sketch origin. \"center\" adds the .middle point, two MIDPOINT " +
            "relations and an origin tie, so a width change grows both sides symmetrically (center point " +
            "rectangle). \"corner\" pins the bottom-left corner (corner rectangle).",
        ),
      fillets: z
        .array(
          z.object({
            corner: z.enum(["bl", "br", "tr", "tl"]),
            radius: z.number().positive().describe(`Fillet radius in ${unitName()}.`),
          }),
        )
        .optional()
        .describe(
          "Round the given corners the way the Sketch fillet tool does: lines are trimmed, each corner gets a " +
            "visualSharp point, an arc, TANGENT relations and its own RADIUS dimension (no EQUAL, so each radius " +
            "stays editable). Size dimensions are dropped while fillets are present — see size_dimensions.",
        ),
      size_dimensions: z
        .boolean()
        .optional()
        .describe(
          "Add width/height as DISTANCE between opposite sides. Default: on without fillets, off with them, " +
            "because the distance then measures between trimmed endpoints and can block editing a single radius.",
        ),
    },
    handler: (args, ctx) =>
      addPartStudioFeature(ctx, args, () =>
        (args.anchor || args.fillets
          ? buildToolRectangleSketch({
              name: args.name ?? "Sketch",
              plane: args.plane ?? "Front",
              planeFeatureId: args.plane_feature,
              corner1: parsePoint2(args.corner1),
              corner2: parsePoint2(args.corner2),
              anchor: args.anchor,
              fillets: args.fillets,
              sizeDimensions: args.size_dimensions,
              widthVariable: args.width_variable,
              heightVariable: args.height_variable,
              undimensioned: args.undimensioned,
            })
          : buildRectangleSketch({
          name: args.name ?? "Sketch",
          plane: args.plane ?? "Front",
          planeFeatureId: args.plane_feature,
          corner1: parsePoint2(args.corner1),
          corner2: parsePoint2(args.corner2),
              widthVariable: args.width_variable,
              heightVariable: args.height_variable,
              undimensioned: args.undimensioned,
            })),
      ),
  },
  {
    name: "onshape_sketch_circle",
    title: "Sketch a circle",
    description:
      "Add a sketch holding one circle, dimensioned by default with a driving diameter " +
      "(undimensioned: true for the bare payload; diameter_variable drives it from the variable table). " +
      "mode: 'three_point' takes three points on the circumference and stores only the circle they define — " +
      "the three points are discarded, exactly as the UI's 3 point circle does.",
    inputSchema: {
      ...sketchBase,
      name: nameShape("Sketch circle"),
      mode: z
        .enum(["center", "three_point"])
        .optional()
        .describe("center (default): centre + radius. three_point: three circumference points, discarded after solving."),
      center: point2Shape("Circle centre (center mode).").optional(),
      radius: z.number().positive().describe(`Radius in ${unitName()} (center mode).`).optional(),
      through: z
        .array(point2Shape("A point on the circumference."))
        .length(3)
        .optional()
        .describe("Three points on the circumference (three_point mode). Collinear or coincident points are rejected."),
      dimension: z
        .enum(["diameter", "radius"])
        .optional()
        .describe("Dimension kind written into the sketch; the UI's default for a circle is a diameter."),
      pin: z
        .enum(["origin"])
        .optional()
        .describe("Tie the centre to the sketch origin so later edits cannot move the circle."),
      diameter_variable: z
        .string()
        .optional()
        .describe("Part Studio variable that drives the diameter instead of the numeric dimension."),
      undimensioned: z
        .boolean()
        .optional()
        .describe("Leave the circle with bare geometry and no dimension (upstream behaviour)."),
    },
    handler: (args, ctx) =>
      addPartStudioFeature(ctx, args, () =>
        buildCircleSketch({
          name: args.name ?? "Sketch circle",
          plane: args.plane ?? "Front",
          planeFeatureId: args.plane_feature,
          mode: args.mode,
          center: args.center === undefined ? undefined : parsePoint2(args.center),
          radius: args.radius,
          through: args.through?.map((p: unknown) => parsePoint2(p)),
          dimension: args.dimension,
          pin: args.pin,
          diameterVariable: args.diameter_variable,
          undimensioned: args.undimensioned,
        }),
      ),
  },
  {
    name: "onshape_sketch_line",
    title: "Sketch a line",
    description: "Add a sketch holding one line segment. A line alone encloses no region, so it cannot be extruded.",
    inputSchema: {
      ...sketchBase,
      name: nameShape("Sketch"),
      start: point2Shape("Start point."),
      end: point2Shape("End point."),
    },
    handler: (args, ctx) =>
      addPartStudioFeature(ctx, args, () =>
        buildLineSketch({
          name: args.name ?? "Sketch",
          plane: args.plane ?? "Front",
          planeFeatureId: args.plane_feature,
          start: parsePoint2(args.start),
          end: parsePoint2(args.end),
        }),
      ),
  },
  {
    name: "onshape_sketch_circle_axis",
    title: "Sketch a circle with a revolve axis",
    description:
      "Add a sketch with a circle profile and a construction line. onshape_revolve spins the profile around that " +
      "construction line, which is how you get a torus or a ring.",
    inputSchema: {
      ...targetShape,
      ...validateShape,
      plane: planeShape,
      name: nameShape("Sketch circle and axis"),
      center: point2Shape("Circle centre."),
      radius: z.number().positive().describe(`Radius in ${unitName()}.`),
      axis_start: point2Shape("Axis start."),
      axis_end: point2Shape("Axis end."),
    },
    handler: (args, ctx) =>
      addPartStudioFeature(ctx, args, () =>
        buildCircleAxisSketch({
          name: args.name ?? "Sketch circle and axis",
          plane: args.plane ?? "Front",
          center: parsePoint2(args.center),
          radius: args.radius,
          axisStart: parsePoint2(args.axis_start),
          axisEnd: parsePoint2(args.axis_end),
        }),
      ),
  },

  {
    name: "onshape_sketch_slot",
    title: "Sketch a slot",
    description:
      "Add a straight slot: two parallel sides capped by two semicircles, tangent and equal, ready to extrude or " +
      "cut. `length` is the overall length by default; with mode=center_to_center it is the distance between the " +
      "arc centres. Area = width·(overall − width) + π·(width/2)².",
    inputSchema: {
      ...targetShape,
      ...validateShape,
      plane: planeShape,
      plane_feature: planeFeatureShape,
      name: nameShape("Slot"),
      length: z.number().positive().describe(`Overall length in ${unitName()}, or centre-to-centre with mode=center_to_center.`),
      width: z.number().positive().describe(`Slot width (the diameter of the end arcs), in ${unitName()}.`),
      mode: z.enum(["overall", "center_to_center"]).optional().describe("How `length` is measured (default overall)."),
      centered: z.boolean().optional().describe("Centre the slot on the sketch origin instead of starting at x = 0."),
    },
    handler: (args, ctx) =>
      addPartStudioFeature(ctx, args, () =>
        buildSlotSketch({
          name: args.name ?? "Slot",
          plane: args.plane ?? "Front",
          planeFeatureId: args.plane_feature,
          length: args.length,
          width: args.width,
          mode: args.mode,
          centered: args.centered,
        }),
      ),
  },
  {
    name: "onshape_sketch_polygon",
    title: "Sketch a regular polygon",
    description:
      "Add a regular polygon of `sides` equal lines. The radius is the vertex radius (the circumscribed circle) " +
      "unless circumscribed=true, which takes the apothem — the number a drawing usually quotes.",
    inputSchema: {
      ...targetShape,
      ...validateShape,
      plane: planeShape,
      plane_feature: planeFeatureShape,
      name: nameShape("Polygon"),
      sides: z.number().int().min(3).describe("Number of sides."),
      radius: z.number().positive().describe(`Vertex radius, or apothem with circumscribed=true, in ${unitName()}.`),
      rotation: z.number().optional().describe("Rotation of the first vertex in degrees (default 0, on +X)."),
      circumscribed: z.boolean().optional().describe("Treat `radius` as the apothem instead of the vertex radius."),
    },
    handler: (args, ctx) =>
      addPartStudioFeature(ctx, args, () =>
        buildPolygonSketch({
          name: args.name ?? "Polygon",
          plane: args.plane ?? "Front",
          planeFeatureId: args.plane_feature,
          sides: args.sides,
          radius: args.radius,
          rotation: args.rotation,
          circumscribed: args.circumscribed,
        }),
      ),
  },
  {
    name: "onshape_sketch_chamfer",
    title: "Sketch a rectangle with chamfered corners",
    description:
      "Add a rectangle whose corners are cut at 45° by straight lines at `distance` along both sides. Same corner " +
      "order as the fillet option: bl, br, tr, tl.",
    inputSchema: {
      ...targetShape,
      ...validateShape,
      plane: planeShape,
      plane_feature: planeFeatureShape,
      name: nameShape("Chamfered rectangle"),
      corner1: point2Shape("First corner."),
      corner2: point2Shape("Opposite corner."),
      distance: z.number().positive().describe(`Chamfer leg length in ${unitName()}.`),
      corners: z
        .array(z.enum(["bl", "br", "tr", "tl"]))
        .optional()
        .describe("Which corners to chamfer (default all four)."),
    },
    handler: (args, ctx) =>
      addPartStudioFeature(ctx, args, () =>
        buildChamferRectangleSketch({
          name: args.name ?? "Chamfered rectangle",
          plane: args.plane ?? "Front",
          planeFeatureId: args.plane_feature,
          corner1: parsePoint2(args.corner1),
          corner2: parsePoint2(args.corner2),
          distance: args.distance,
          corners: args.corners,
        }),
      ),
  },
  {
    name: "onshape_create_sketch",
    title: "Sketch arbitrary entities",
    description:
      "Add a sketch from a list of entities: lines, circles, rectangles, arcs, splines and points. Use this when " +
      "the single-shape sketch tools cannot express the profile. A closed spline is sent as one periodic curve, so " +
      "a loft sees a single edge per section instead of a chain of segments — that is what keeps an aerofoil " +
      "smooth. Close the profile if you intend to extrude it.",
    inputSchema: {
      ...sketchBase,
      name: nameShape("Sketch"),
      entities: z
        .array(
          z.object({
            type: z.enum(["line", "circle", "rectangle", "arc", "arc3", "spline", "point", "ellipse", "conic", "bezier", "bspline"]),
            construction: z.boolean().optional().describe("Construction geometry: guides the model, makes no region."),
            start: z.any().optional().describe("Line start [x, y]."),
            end: z.any().optional().describe("Line end [x, y]."),
            center: z.any().optional().describe("Circle or arc centre [x, y]."),
            radius: z.number().optional().describe(`Circle or arc radius, in ${unitName()}.`),
            corner1: z.any().optional().describe("Rectangle corner [x, y]."),
            corner2: z.any().optional().describe("Opposite rectangle corner [x, y]."),
            middle: z.any().optional().describe("Middle point for type=arc3 (the arc passes through it)."),
            start_angle: z.number().optional().describe("Arc or elliptical-arc start angle in degrees, counter-clockwise from +X."),
            end_angle: z.number().optional().describe("Arc or elliptical-arc end angle in degrees."),
            minor_radius: z.number().optional().describe(`Ellipse minor semi-axis, in ${unitName()}.`),
            rotation: z.number().optional().describe("Ellipse major-axis rotation in degrees."),
            points: z
              .array(z.any())
              .optional()
              .describe(
                "Spline interpolation points [[x, y], ...] (the curve passes through all of them), or a conic's " +
                  "three points [start, apex, end].",
              ),
            degree: z.number().int().optional().describe("Degree of a bspline (default 3)."),
            knots: z.array(z.number()).optional().describe("Knot vector for a bspline; defaults are generated."),
            is_periodic: z.boolean().optional().describe("Closed (periodic) control-point spline."),
            rho: z
              .number()
              .optional()
              .describe("Conic shape parameter, 0 < rho < 1: <0.5 elliptic, 0.5 parabolic, >0.5 hyperbolic."),
            closed: z
              .boolean()
              .optional()
              .describe("Close the spline into a periodic curve (needed for a profile you intend to loft or extrude)."),
          }),
        )
        .min(1)
        .describe("Entities making up the sketch."),
      constraints: z
        .array(
          z.object({
            type: z.enum(["coincident", "parallel", "perpendicular", "horizontal", "vertical", "tangent", "pierce"]),
            first: z.string().describe('First entity point or edge, e.g. "e0.start".'),
            second: z
              .string()
              .optional()
              .describe(
                "Second entity point or edge (not used by horizontal/vertical); for pierce, the feature id of the " +
                  "external curve the point must lie on.",
              ),
          }),
        )
        .optional()
        .describe(
          "Geometric relations. Curves that merely share coordinates stay separate points, so joining " +
            "two splines into one closed profile needs coincident relations between their endpoints.",
        ),
    },
    handler: (args, ctx) =>
      addPartStudioFeature(ctx, args, () =>
        buildSketchFromEntities({
          name: args.name ?? "Sketch",
          plane: args.plane ?? "Front",
          planeFeatureId: args.plane_feature,
          constraints: args.constraints as never,
          entities: (args.entities as Array<Record<string, any>>).map((entity) => ({
            ...entity,
            startAngle: entity.start_angle,
            endAngle: entity.end_angle,
            minorRadius: entity.minor_radius,
            degree: entity.degree,
            knots: entity.knots,
            isPeriodic: entity.is_periodic,
          })) as never,
        }),
      ),
  },
  {
    name: "onshape_sketch_candy_cane_path",
    title: "Sketch a hooked sweep path",
    description:
      "Add a sketch of a straight stem joined to a hooked arc, approximated by segments — a ready-made path for " +
      "onshape_sweep.",
    inputSchema: {
      ...targetShape,
      ...validateShape,
      plane: planeShape,
      name: nameShape("Candy cane centerline"),
      x: z.number().optional().describe("X position of the stem (default 0)."),
      bottom: z.number().optional().describe("Y of the stem's bottom (default 0)."),
      straight_height: z.number().positive().describe(`Length of the straight stem, in ${unitName()}.`),
      hook_radius: z.number().positive().describe(`Radius of the hook, in ${unitName()}.`),
      hook_angle: z.number().optional().describe("Sweep of the hook in degrees (default 210)."),
      segments: z.number().int().min(2).optional().describe("Total segments used to approximate the path (default 24)."),
    },
    handler: (args, ctx) =>
      addPartStudioFeature(ctx, args, () =>
        buildCandyCanePathSketch({
          name: args.name ?? "Candy cane centerline",
          plane: args.plane ?? "Front",
          x: args.x ?? 0,
          bottom: args.bottom ?? 0,
          straightHeight: args.straight_height,
          hookRadius: args.hook_radius,
          hookAngle: args.hook_angle ?? 210,
          segments: args.segments ?? 24,
        }),
      ),
  },
];
