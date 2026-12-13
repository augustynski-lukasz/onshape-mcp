/** Solid feature payloads: extrude, revolve, sweep, thicken, boolean, fillet,
 *  chamfer, shell, draft, mirror, patterns and construction planes.
 *  Derived from onshape-cli (MIT, see NOTICE). */

import { unitDefault, unitWord } from "../units.js";
import {
  featureCall,
  pBool,
  pEnum,
  pQuantity,
  pQuery,
  pSketchEdges,
  pSketchRegion,
  planeId,
  qAllBodies,
  resolveEntityQuery,
  type Feature,
  type Selection,
} from "./params.js";

/** NEW makes a body, ADD/REMOVE/INTERSECT combine with existing ones. */
export type OperationType = "NEW" | "ADD" | "REMOVE" | "INTERSECT";

/** Where an extrude stops. BLIND goes `depth` along the sketch normal,
 *  SYMMETRIC goes `depth` in total split evenly about the sketch plane, and
 *  THROUGH_ALL goes past every body in the Part Studio. */
export type ExtrudeEnd = "BLIND" | "SYMMETRIC" | "THROUGH_ALL";

export function buildExtrude(input: {
  name: string;
  sketchFeatureId: string;
  depth?: number;
  operationType: string;
  depthVariable?: string;
  end?: ExtrudeEnd;
  /** Extrude against the sketch normal rather than along it. */
  opposite?: boolean;
}): Feature {
  const end = input.end ?? "BLIND";
  if (end === "SYMMETRIC" && input.opposite) {
    throw new Error("A symmetric extrude grows both ways; it has no opposite direction.");
  }
  const parameters = [
    pSketchRegion("entities", input.sketchFeatureId),
    pEnum("operationType", "NewBodyOperationType", input.operationType),
  ];
  // A blind extrude leaves endBound at its BLIND default, so the payload stays
  // exactly the one proven against Onshape before the other end types existed.
  if (end === "THROUGH_ALL") {
    parameters.push(pEnum("endBound", "BoundingType", "THROUGH_ALL"));
  } else {
    if (input.depth === undefined && !input.depthVariable) {
      throw new Error(`A ${end.toLowerCase()} extrude needs a depth or a depth variable.`);
    }
    parameters.push(pQuantity("depth", input.depth ?? 0, unitWord(), { variable: input.depthVariable }));
  }
  // Onshape's extrude takes symmetry as its own `symmetric` flag on a blind
  // extrude; SYMMETRIC is not among the documented BoundingType values.
  if (end === "SYMMETRIC") parameters.push(pBool("symmetric", true));
  parameters.push(pBool("oppositeDirection", input.opposite ?? false), pBool("defaultScope", true));
  return featureCall("extrude", input.name, parameters);
}

/** Thicken of a sketch region. Like every other feature it needs the BTFeatureDefinitionCall
 *  envelope — posting the bare BTMFeature is rejected with "not subtype of
 *  BTFeatureDefinitionCall", which is how this tool silently added nothing until it was measured. */
export function buildThicken(input: {
  name: string;
  sketchFeatureId: string;
  thickness: number;
  operationType: string;
  thicknessVariable?: string;
  midplane?: boolean;
  opposite?: boolean;
}): Feature {
  return featureCall("thicken", input.name, [
    pEnum("operationType", "NewBodyOperationType", input.operationType),
    pSketchRegion("entities", input.sketchFeatureId),
    pBool("midplane", input.midplane ?? false),
    input.thicknessVariable
      ? pQuantity("thickness1", 0, unitWord(), { variable: input.thicknessVariable })
      : pQuantity("thickness1", input.thickness, unitWord()),
    pBool("oppositeDirection", input.opposite ?? false),
    pQuantity("thickness2", 0, unitWord()),
  ]);
}

/** Revolve around the sketch's own construction line. */
export function buildRevolve(input: {
  name: string;
  sketchFeatureId: string;
  angle: number;
  operationType: string;
}): Feature {
  return featureCall("revolve", input.name, [
    pEnum("bodyType", "ExtendedToolBodyType", "SOLID"),
    pEnum("operationType", "NewBodyOperationType", input.operationType),
    pSketchRegion("entities", input.sketchFeatureId),
    pQuery("axis", {
      queryString: `query = qConstructionFilter(qCreatedBy(makeId("${input.sketchFeatureId}"), EntityType.EDGE), ConstructionObject.YES);`,
      featureId: input.sketchFeatureId,
    }),
    pBool("fullRevolve", false),
    pEnum("endBound", "RevolveBoundingType", "BLIND"),
    pQuantity("angle", input.angle, "deg"),
    pBool("defaultScope", true),
  ]);
}

/** Revolve around an explicitly selected axis. */
export function buildRevolveAxis(opts: {
  name?: string;
  sketchFeatureId: string;
  axisQuery?: string;
  axisIds?: string[];
  operationType?: string;
  revolveType?: string;
  angle?: number;
}): Feature {
  const axis = opts.axisIds?.length
    ? pQuery("axis", { deterministicIds: opts.axisIds })
    : pQuery("axis", { queryString: opts.axisQuery });
  const full = (opts.revolveType ?? "FULL") === "FULL";
  const params: Feature[] = [
    pEnum("bodyType", "ExtendedToolBodyType", "SOLID"),
    pEnum("operationType", "NewBodyOperationType", opts.operationType ?? "NEW"),
    pSketchRegion("entities", opts.sketchFeatureId),
    axis,
    pBool("fullRevolve", full),
  ];
  if (!full) {
    params.push(pEnum("endBound", "RevolveBoundingType", "BLIND"));
    params.push(pQuantity("angle", opts.angle ?? 360, "deg"));
  }
  params.push(pBool("defaultScope", true));
  return featureCall("revolve", opts.name ?? "Revolve", params);
}

export function buildSweep(input: {
  name: string;
  profileSketchFeatureId: string;
  pathSketchFeatureId?: string;
  /** A curve-making feature (helix, projected curve, composite curve) used as the path. */
  pathFeatureId?: string;
  operationType: string;
  /** Twist the profile as it travels: TURNS (total revolutions), ANGLE (degrees at the end) or
   *  PITCH (axial distance per revolution). Parameter ids read from the sweep feature spec. */
  twist?: { type: "TURNS" | "ANGLE" | "PITCH"; turns?: number; angle?: number; pitch?: number; ccw?: boolean };
  profileControl?: "NONE" | "KEEP_ORIENTATION" | "LOCK_FACES" | "LOCK_DIRECTION";
  lockFaceIds?: string[];
  lockDirectionIds?: string[];
  scale?: number;
  extendToFullPath?: boolean;
  trimEnds?: boolean;
}): Feature {
  const params: Feature[] = [
    pEnum("bodyType", "ExtendedToolBodyType", "SOLID"),
    pEnum("operationType", "NewBodyOperationType", input.operationType),
    pSketchRegion("profiles", input.profileSketchFeatureId),
    input.pathFeatureId
      ? pQuery("path", { queryString: `query = qCreatedBy(id + "${input.pathFeatureId}", EntityType.EDGE);` })
      : pSketchEdges("path", input.pathSketchFeatureId as string),
    pEnum("profileControl", "ProfileControlMode", input.profileControl ?? "NONE"),
    pBool("hasTwist", Boolean(input.twist)),
  ];
  if (input.twist) {
    params.push(
      pEnum("twistType", "SweepTwistType", input.twist.type),
      pQuantity("turns", input.twist.turns ?? 1, "", {}),
      pQuantity("angle", input.twist.angle ?? 0, "deg", {}),
      pQuantity("pitch", input.twist.pitch ?? unitDefault(25, 1), unitWord(), {}),
      pBool("ccw", input.twist.ccw ?? true),
    );
  }
  if (input.profileControl === "LOCK_FACES" && input.lockFaceIds?.length) {
    params.push(pQuery("lockFaces", { deterministicIds: input.lockFaceIds }));
  }
  if (input.profileControl === "LOCK_DIRECTION" && input.lockDirectionIds?.length) {
    params.push(pQuery("lockDirectionQuery", { deterministicIds: input.lockDirectionIds }));
  }
  params.push(pBool("hasScale", input.scale !== undefined));
  if (input.scale !== undefined) params.push(pQuantity("scaleFactor", input.scale, "", {}));
  params.push(
    pBool("extendToFullPath", input.extendToFullPath ?? false),
    pBool("trimEnds", input.trimEnds ?? true),
    pBool("defaultScope", true),
  );
  return featureCall("sweep", input.name, params);
}

/** Helix around a cylindrical/conical face, an axis, or a circular edge — the native feature, so no
 *  FeatureScript is needed. Parameter ids and enum options come from `specs/helix.md`. */
export function buildHelix(input: {
  name: string;
  axisType?: "SURFACE" | "AXIS" | "CIRCLE";
  entityIds?: string[];
  entityQuery?: string;
  pathType?: "TURNS" | "PITCH" | "TURNS_PITCH";
  startType?: "START_ANGLE" | "START_POINT";
  startAngle?: number;
  startPointIds?: string[];
  endType?: "HEIGHT" | "END_POINT";
  height?: number;
  endPointIds?: string[];
  revolutions?: number;
  pitch?: number;
  handedness?: "CW" | "CCW";
  oppositeDirection?: boolean;
}): Feature {
  const axisType = input.axisType ?? "SURFACE";
  const seed = input.entityQuery
    ? pQuery("entities", { queryString: input.entityQuery })
    : pQuery("entities", { deterministicIds: input.entityIds ?? [] });
  const params: Feature[] = [
    seed,
    pEnum("axisType", "AxisType", axisType),
  ];
  if (axisType === "SURFACE") params.push(seed);
  if (axisType === "AXIS" && input.entityIds?.length) {
    params.push(pQuery("axis", { deterministicIds: input.entityIds }));
  }
  if (axisType === "CIRCLE" && input.entityIds?.length) {
    params.push(pQuery("edge", { deterministicIds: input.entityIds }));
  }
  params.push(
    pEnum("pathType", "PathType", input.pathType ?? "TURNS"),
    pBool("oppositeDirection", input.oppositeDirection ?? false),
    pEnum("startType", "StartType", input.startType ?? "START_ANGLE"),
  );
  if (input.startType === "START_POINT" && input.startPointIds?.length) {
    params.push(pQuery("startPoint", { deterministicIds: input.startPointIds }));
  } else {
    params.push(pQuantity("startAngle", input.startAngle ?? 0, "deg", {}));
  }
  params.push(
    pEnum("endType", "EndType", input.endType ?? "HEIGHT"),
  );
  if (input.endType === "END_POINT" && input.endPointIds?.length) {
    params.push(pQuery("endPoint", { deterministicIds: input.endPointIds }));
  } else {
    params.push(
      pQuantity("height", input.height ?? unitDefault(25, 1), unitWord(), {}),
      pQuantity("revolutions", input.revolutions ?? 4, "", {}),
    );
  }
  if (input.pathType === "PITCH" || input.pathType === "TURNS_PITCH") {
    params.push(pQuantity("helicalPitch", input.pitch ?? unitDefault(25, 1), unitWord(), {}));
  }
  params.push(pEnum("handedness", "Direction", input.handedness ?? "CW"));
  return featureCall("helix", input.name, params);
}

/** Loft through sketch regions in order, which is how a section that changes
 *  along a span is modelled (a propeller blade, a duct transition).
 *
 *  Onshape takes the section list as an array parameter: each `items` entry is a
 *  BTMArrayParameterItem-1843 holding one query list under `sheetProfileEntities`.
 *  A plain BTMParameterQueryList in its place is rejected with "does not match its
 *  feature spec", and a query list as an array item with "not subtype of
 *  BTMArrayParameterItem". */
export function buildLoft(input: {
  name: string;
  sectionFeatureIds: string[];
  operationType?: string;
  bodyType?: string;
  defaultScope?: boolean;
  /** Guide curves as geometry ids (model edges/curves from onshape_get_body_details). */
  guideIds?: string[];
  startCondition?: string;
  endCondition?: string;
  startMagnitude?: number;
  endMagnitude?: number;
  /** Align the vertices of the sections by hand instead of letting Onshape pair them in order. */
  matchConnections?: boolean;
  showIsocurves?: boolean;
  curveCount?: number;
}): Feature {
  if (input.sectionFeatureIds.length < 2) {
    throw new Error("A loft needs at least two sketch sections, in order along the loft.");
  }
  const items = input.sectionFeatureIds.map((featureId) => ({
    btType: "BTMArrayParameterItem-1843",
    parameters: [
      {
        btType: "BTMParameterQueryList-148",
        parameterId: "sheetProfileEntities",
        parameterName: "",
        queries: [
          {
            btType: "BTMIndividualSketchRegionQuery-140",
            featureId,
            queryStatement: null,
            filterInnerLoops: true,
            deterministicIds: [],
          },
        ],
      },
    ],
  }));
  const params: Feature[] = [
    pEnum("bodyType", "ExtendedToolBodyType", input.bodyType ?? "SOLID"),
    pEnum("operationType", "NewBodyOperationType", input.operationType ?? "NEW"),
    pEnum("surfaceOperationType", "NewSurfaceOperationType", "NEW"),
    { btType: "BTMParameterArray-2025", parameterId: "sheetProfilesArray", parameterName: "", items },
  ];
  if (input.startCondition && input.startCondition !== "DEFAULT") {
    params.push(
      pEnum("startCondition", "LoftEndDerivativeType", input.startCondition),
      pQuantity("startMagnitude", input.startMagnitude ?? 1, "", {}),
    );
  }
  if (input.endCondition && input.endCondition !== "DEFAULT") {
    params.push(
      pEnum("endCondition", "LoftEndDerivativeType", input.endCondition),
      pQuantity("endMagnitude", input.endMagnitude ?? 1, "", {}),
    );
  }
  if (input.guideIds?.length) {
    // read back from a working loft: a guide item is a query list under `guideEntities` holding a
    // plain BTMIndividualQuery over geometry ids, plus its own continuity enum. A sketch-region
    // query in that slot is rejected with "does not match its feature spec".
    const guides = input.guideIds.map((geometryId) => ({
      btType: "BTMArrayParameterItem-1843",
      parameters: [
        {
          btType: "BTMParameterQueryList-148",
          parameterId: "guideEntities",
          parameterName: "",
          // A short id ("JKF") does not resolve here: the stored query collapses to NOTHING and the
          // guide list reads back empty. A FeatureScript query over the guide's own feature does
          // resolve, so `feature:<id>` is the form that works; a bare id is kept for completeness.
          queries: [
            geometryId.startsWith("feature:")
              ? {
                  btType: "BTMIndividualQuery-138",
                  queryString: `query = qCreatedBy(id + "${geometryId.slice(8)}", EntityType.EDGE);`,
                  queryStatement: null,
                  deterministicIds: [],
                }
              : { btType: "BTMIndividualQuery-138", geometryIds: [geometryId], queryStatement: null, deterministicIds: [] },
          ],
        },
        { btType: "BTMParameterEnum-145", enumName: "LoftGuideDerivativeType", value: "DEFAULT", parameterId: "guideDerivativeType" },
        // the item carries three parameters; omitting the magnitude fails the whole array
        { btType: "BTMParameterQuantity-147", expression: "1.0", parameterId: "guideDerivativeMagnitude", isInteger: false },
      ],
    }));
    params.push(
      pBool("addGuides", true),
      { btType: "BTMParameterArray-2025", parameterId: "guidesArray", parameterName: "", items: guides },
      pBool("trimGuidesByProfiles", true),
    );
  }
  params.push(pBool("matchConnections", input.matchConnections ?? false));
  if (input.showIsocurves) {
    params.push(pBool("showIsocurves", true), pQuantity("curveCount", input.curveCount ?? 10, "", {}));
  }
  params.push(pBool("defaultScope", input.defaultScope ?? true));
  return featureCall("loft", input.name, params);
}

/** Split parts with a construction plane or surface. Verified: a 100 × 50 × 40 box split by a
 *  mid-plane becomes two bodies when the tool is referenced through qCreatedBy — a bare plane id
 *  is silently ignored, which is why `toolFeature` exists as a separate argument. */
export function buildSplit(input: {
  name?: string;
  targetIds: string[];
  toolFeature?: string;
  toolIds?: string[];
  splitType?: "PART" | "FACE";
  keepTools?: boolean;
  keepBothSides?: boolean;
}): Feature {
  if (!input.toolFeature && !input.toolIds?.length) {
    throw new Error("Split needs a tool: pass tool_feature (a plane or surface feature) or tool_ids.");
  }
  const tool = input.toolFeature
    ? pQuery("tool", { queryString: `query = qCreatedBy(id + "${input.toolFeature}");` })
    : pQuery("tool", { deterministicIds: input.toolIds ?? [] });
  return featureCall("splitPart", input.name ?? "Split", [
    pEnum("splitType", "SplitType", input.splitType ?? "PART"),
    pQuery("targets", { deterministicIds: input.targetIds }),
    pBool("keepTools", input.keepTools ?? false),
    pBool("keepBothSides", input.keepBothSides ?? true),
    tool,
    pQuery("faceTargets", { deterministicIds: [] }),
    pQuery("faceTools", { deterministicIds: [] }),
  ]);
}

/** Wrap faces or curves onto another face — the emboss/deboss tool.
 *
 *  Payload shape read from a working public document: `source` and `destination` are plain
 *  `BTMIndividualQuery` lists over geometry ids, and the anchors stay present as empty queries.
 *  `resultType: SOLID` wraps faces (the UI's default); `SURFACE` wraps curves. */
export function buildWrap(input: {
  name?: string;
  sourceIds: string[];
  destinationIds: string[];
  operationType?: "NEW" | "ADD" | "REMOVE" | "INTERSECT";
  resultType?: "SOLID" | "SURFACE";
  thickness?: number;
  angle?: number;
  flipAlignment?: boolean;
  trim?: boolean;
  oppositeDirection?: boolean;
  defaultScope?: boolean;
  booleanScopeIds?: string[];
}): Feature {
  if (!input.sourceIds.length || !input.destinationIds.length) {
    throw new Error("Wrap needs at least one source face/curve and one destination face.");
  }
  return featureCall("wrap", input.name ?? "Wrap", [
    pEnum("resultType", "WrapResultType", input.resultType ?? "SOLID"),
    pEnum("operationType", "NewBodyOperationType", input.operationType ?? "ADD"),
    pQuery("source", { deterministicIds: input.sourceIds }),
    pQuery("destination", { deterministicIds: input.destinationIds }),
    pBool("flipAlignment", input.flipAlignment ?? false),
    pBool("trim", input.trim ?? false),
    pBool("customAnchors", false),
    pQuery("sourceAnchor", { deterministicIds: [] }),
    pQuery("destinationAnchor", { deterministicIds: [] }),
    pQuantity("angle", input.angle ?? 0, "deg", {}),
    pBool("angleOppositeDirection", false),
    pQuantity("uShift", 0, unitWord(), {}),
    pBool("uShiftOppositeDirection", false),
    pQuantity("vShift", 0, unitWord(), {}),
    pBool("vShiftOppositeDirection", false),
    pQuantity("thickness", input.thickness ?? unitDefault(2, 0.1), unitWord(), {}),
    pBool("oppositeDirection", input.oppositeDirection ?? true),
    // Without a merge scope an ADD/REMOVE wrap has no target body and regenerates OK while changing
    // nothing — the same silent no-op class as rib with a parallel extrusion direction.
    pBool("defaultScope", input.defaultScope ?? true),
    pQuery("booleanScope", { deterministicIds: input.booleanScopeIds ?? [] }),
  ]);
}

/** Fill a hole bounded by edges. Payload read from a working public document: the `edges` array is
 *  what the spec cannot describe — each item pairs `entities` (a query over geometry ids) with its
 *  own `continuity` enum (`GeometricContinuity`, G0/G1/G2). */
export function buildFill(input: {
  name?: string;
  edgeGroups: Array<{ ids: string[]; continuity?: "G0" | "G1" | "G2"; adjacentFaces?: string[] }>;
  operationType?: "NEW" | "ADD";
  constraintMode?: "PRECISE" | "SAMPLED";
  guideIds?: string[];
  showIsocurves?: boolean;
  merge?: boolean;
}): Feature {
  if (!input.edgeGroups.length) throw new Error("Fill needs at least one group of boundary edges.");
  // A fill item carries THREE parameters — continuity, adjacentFaces and entities. Omitting
  // adjacentFaces is rejected with "Parameter edges in feature … does not match its feature spec".
  const items = input.edgeGroups.map((group) => ({
    btType: "BTMArrayParameterItem-1843",
    parameters: [
      pEnum("continuity", "GeometricContinuity", group.continuity ?? "G0"),
      pQuery("adjacentFaces", { deterministicIds: group.adjacentFaces ?? [] }),
      { btType: "BTMParameterQueryList-148", parameterId: "entities", parameterName: "", queries: [{ btType: "BTMIndividualQuery-138", deterministicIds: group.ids }] },
    ],
  }));
  // The feature validates its FULL parameter list: a call that omits the trailing conditional
  // parameters is rejected one by one ("Parameter sampleSize … does not match its feature spec").
  return featureCall("fill", input.name ?? "Fill", [
    pQuery("preselectedEntities", { deterministicIds: [] }),
    pEnum("surfaceOperationType", "NewSurfaceOperationType", input.operationType ?? "NEW"),
    { btType: "BTMParameterArray-2025", parameterId: "edges", parameterName: "", items },
    pBool("addGuides", Boolean(input.guideIds?.length)),
    pQuery("guideEntities", { deterministicIds: input.guideIds ?? [] }),
    pEnum("constraintMode", "FillConstraintMode", input.constraintMode ?? "PRECISE"),
    pQuantity("sampleSize", 5, "", { isInteger: true }),
    pBool("showIsocurves", input.showIsocurves ?? false),
    pQuantity("curveCount", 10, "", { isInteger: true }),
    pBool("defaultSurfaceScope", input.merge ?? false),
    pQuery("booleanSurfaceScope", { deterministicIds: [] }),
  ]);
}

export function buildBoundarySurface(input: {
  name?: string;
  uProfiles: Array<{ ids: string[]; condition?: "NONE" | "NORMAL_TO_PROFILE" | "TANGENT_TO_PROFILE" | "MATCH_TANGENT" | "MATCH_CURVATURE"; magnitude?: number; referenceIds?: string[] }>;
  vProfiles: Array<{ ids: string[]; condition?: "NONE" | "NORMAL_TO_PROFILE" | "TANGENT_TO_PROFILE" | "MATCH_TANGENT" | "MATCH_CURVATURE"; magnitude?: number; referenceIds?: string[] }>;
  operationType?: "NEW" | "ADD";
  showIsocurves?: boolean;
  merge?: boolean;
}): Feature {
  if (!input.uProfiles.length || !input.vProfiles.length) {
    throw new Error("Boundary surface needs at least one U and one V profile.");
  }
  // A profile item is four parameters, and the query lists carry an EDGE filter while `uReference`
  // is an EMPTY list — an individual query with no ids is rejected as "does not match its feature
  // spec".
  const queryList = (parameterId: string, ids: string[]) => ({
    btType: "BTMParameterQueryList-148",
    parameterId,
    parameterName: "",
    queries: ids.length ? [{ btType: "BTMIndividualQuery-138", deterministicIds: ids }] : [],
    filter: null,
  });
  const items = (
    prefix: "u" | "v",
    profiles: typeof input.uProfiles,
  ): Array<Record<string, unknown>> =>
    profiles.map((profile) => ({
      btType: "BTMArrayParameterItem-1843",
      parameters: [
        queryList(`${prefix}ProfileEntities`, profile.ids),
        pEnum(`${prefix}Condition`, "BSurfEndDerivativeType", profile.condition ?? "DEFAULT"),
        pQuantity(`${prefix}Magnitude`, profile.magnitude ?? 1, "", {}),
        queryList(`${prefix}Reference`, profile.referenceIds ?? []),
        // the item spec has five parameters; uDirection (empty) is the one that is easy to miss
        queryList(`${prefix}Direction`, []),
      ],
    }));
  return featureCall("boundarySurface", input.name ?? "Boundary surface", [
    pEnum("surfaceOperationType", "NewSurfaceOperationType", input.operationType ?? "NEW"),
    { btType: "BTMParameterArray-2025", parameterId: "uProfilesArray", parameterName: "", items: items("u", input.uProfiles) },
    { btType: "BTMParameterArray-2025", parameterId: "vProfilesArray", parameterName: "", items: items("v", input.vProfiles) },
    pBool("showIsocurves", input.showIsocurves ?? false),
    pQuantity("curveCount", 10, "", { isInteger: true }),
    pBool("defaultSurfaceScope", input.merge ?? false),
    pQuery("booleanSurfaceScope", { deterministicIds: [] }),
  ]);
}

/** Remove bodies from the studio — the clean-up step after a construction body (a helix carrier, a
 *  cutting tool) has done its job. */
export function buildDeleteBodies(input: { name?: string; entityIds?: string[]; queryString?: string }): Feature {
  const entities = input.queryString
    ? pQuery("entities", { queryString: input.queryString })
    : pQuery("entities", { deterministicIds: input.entityIds ?? [] });
  return featureCall("deleteBodies", input.name ?? "Delete bodies", [
    pEnum("compositePartOption", "CompositePartDeleteOptions", "DELETE"),
    entities,
  ]);
}

/** A construction plane of any type the UI offers, not just an offset one: `CURVE_POINT` and
 *  `TANGENT_PLANE` are what a sweep along a 3D curve needs for its profile. */
export function buildConstructionPlane(input: {
  name?: string;
  type:
    | "OFFSET"
    | "PLANE_POINT"
    | "LINE_ANGLE"
    | "LINE_POINT"
    | "THREE_POINT"
    | "MID_PLANE"
    | "CURVE_POINT"
    | "TANGENT_PLANE";
  ids?: string[];
  query?: string;
  /** `CURVE_POINT` needs a curve **and** a point on it; a single curve is rejected by Onshape with
   *  "Curve point plane requires a curve and a point". Given the feature that made the curve, the
   *  builder supplies the curve plus its first vertex. */
  curveFeatureId?: string;
  offset?: number;
  angle?: number;
  flipNormal?: boolean;
  width?: number;
  height?: number;
}): Feature {
  let entities: Feature;
  if (input.query) {
    entities = pQuery("entities", { queryString: input.query });
  } else if (input.curveFeatureId) {
    const fid = input.curveFeatureId;
    entities = pQuery("entities", {
      queryString:
        `query = qUnion([qCreatedBy(id + "${fid}", EntityType.EDGE), ` +
        `qNthElement(qCreatedBy(id + "${fid}", EntityType.VERTEX), 0)]);`,
    });
  } else {
    entities = pQuery("entities", { deterministicIds: input.ids ?? [] });
  }
  return featureCall("cPlane", input.name ?? "Plane", [
    entities,
    pEnum("cplaneType", "CPlaneType", input.type),
    pQuantity("offset", input.offset ?? 0, unitWord(), {}),
    pQuantity("angle", input.angle ?? 0, "deg", {}),
    pBool("oppositeDirection", false),
    pBool("flipAlignment", false),
    pBool("flipNormal", input.flipNormal ?? false),
    pQuantity("width", input.width ?? unitDefault(150, 6), unitWord(), {}),
    pQuantity("height", input.height ?? unitDefault(150, 6), unitWord(), {}),
  ]);
}

/** The 3D curve where two groups of surfaces meet. Feed the result to `onshape_sweep` as
 *  `path_feature` — that pairing is the pipe/manifold route. */
export function buildIntersectionCurve(input: {
  name?: string;
  group1: string[];
  group2: string[];
  approximate?: boolean;
}): Feature {
  if (!input.group1.length || !input.group2.length) {
    throw new Error("An intersection curve needs at least one entity in each group.");
  }
  return featureCall("intersectionCurve", input.name ?? "Intersection curve", [
    pQuery("group1", { deterministicIds: input.group1 }),
    pQuery("group2", { deterministicIds: input.group2 }),
    pBool("approximate", input.approximate ?? false),
  ]);
}

export function buildFillet(opts: { name?: string; radius?: number; radiusVariable?: string; filletType?: string } & Selection): Feature {
  return featureCall("fillet", opts.name ?? "Fillet", [
    resolveEntityQuery("entities", opts),
    pQuantity("radius", opts.radius ?? unitDefault(2.5, 0.1), unitWord(), { variable: opts.radiusVariable }),
    pEnum("filletType", "FilletType", opts.filletType ?? "EDGE"),
  ]);
}

export function buildChamfer(
  opts: { name?: string; width?: number; widthVariable?: string; chamferType?: string; angle?: number } & Selection,
): Feature {
  const chamferType = opts.chamferType ?? "EQUAL_OFFSETS";
  const params = [
    resolveEntityQuery("entities", opts),
    pEnum("chamferType", "ChamferType", chamferType),
    pQuantity("width", opts.width ?? unitDefault(2.5, 0.1), unitWord(), { variable: opts.widthVariable }),
  ];
  if (chamferType === "OFFSET_ANGLE" && opts.angle !== undefined) {
    params.push(pQuantity("angle", opts.angle, "deg"));
  }
  return featureCall("chamfer", opts.name ?? "Chamfer", params);
}

export function buildShell(opts: {
  name?: string;
  thickness?: number;
  faceIds?: string[];
  queryString?: string;
  thicknessVariable?: string;
  inward?: boolean;
}): Feature {
  let entities: Feature;
  if (opts.faceIds?.length) entities = pQuery("entities", { deterministicIds: opts.faceIds });
  else if (opts.queryString) entities = pQuery("entities", { queryString: opts.queryString });
  else entities = pQuery("entities", { deterministicIds: [] });
  return featureCall("shell", opts.name ?? "Shell", [
    entities,
    pQuantity("thickness", opts.thickness ?? unitDefault(3, 0.125), unitWord(), { variable: opts.thicknessVariable }),
    pBool("oppositeDirection", !(opts.inward ?? true)),
  ]);
}

export function buildDraft(opts: {
  name?: string;
  angle?: number;
  neutralPlaneQuery?: string;
  faceQuery?: string;
  neutralIds?: string[];
  faceIds?: string[];
  oppositeDirection?: boolean;
}): Feature {
  return featureCall("draft", opts.name ?? "Draft", [
    pQuery("neutralPlane", {
      ...(opts.neutralPlaneQuery ? { queryString: opts.neutralPlaneQuery } : {}),
      ...(opts.neutralIds?.length ? { deterministicIds: opts.neutralIds } : {}),
    }),
    pQuery("draftFaces", {
      ...(opts.faceQuery ? { queryString: opts.faceQuery } : {}),
      ...(opts.faceIds?.length ? { deterministicIds: opts.faceIds } : {}),
    }),
    pQuantity("angle", opts.angle ?? 3, "deg"),
    // the spec names this `pullDirection` ("opposite direction"), not `oppositeDirection`, and an
    // unknown parameter id is dropped without an error — which is why the draft always went outward
    pBool("pullDirection", opts.oppositeDirection ?? false),
  ]);
}

export function buildBoolean(opts: {
  name?: string;
  operationType?: string;
  toolsQuery?: string;
  toolIds?: string[];
  targetsQuery?: string;
  keepTools?: boolean;
}): Feature {
  const operationType = opts.operationType ?? "UNION";
  let tools: Feature;
  if (opts.toolIds?.length) tools = pQuery("tools", { deterministicIds: opts.toolIds });
  else if (opts.toolsQuery) tools = pQuery("tools", { queryString: opts.toolsQuery });
  else tools = pQuery("tools", { queryString: qAllBodies() });

  const params: Feature[] = [
    pEnum("operationType", "BooleanOperationType", operationType),
    pBool("defaultScope", false),
    tools,
    pBool("toolsExplicit", true),
  ];
  if (operationType === "SUBTRACTION") {
    params.push(pBool("targetsAndToolsNeedGrouping", false));
    if (opts.targetsQuery) params.push(pQuery("targets", { queryString: opts.targetsQuery }));
  }
  if (opts.keepTools) params.push(pBool("keepTools", true));
  return featureCall("booleanBodies", opts.name ?? "Boolean", params);
}

/** Union every solid body in the Part Studio — the common cleanup step. */
export function buildBooleanUnion(name = "Union bodies"): Feature {
  return buildBoolean({ name, operationType: "UNION", toolsQuery: qAllBodies() });
}

export function buildMirror(opts: {
  name?: string;
  patternType?: string;
  entitiesQuery: string;
  mirrorPlaneIds?: string[];
  mirrorPlaneQuery?: string;
}): Feature {
  let plane: Feature;
  if (opts.mirrorPlaneIds?.length) plane = pQuery("mirrorPlane", { deterministicIds: opts.mirrorPlaneIds });
  else if (opts.mirrorPlaneQuery) plane = pQuery("mirrorPlane", { queryString: opts.mirrorPlaneQuery });
  else throw new Error("Mirror needs plane_ids or plane_query.");
  return featureCall("mirror", opts.name ?? "Mirror", [
    pEnum("patternType", "MirrorType", opts.patternType ?? "PART"),
    pEnum("operationType", "NewBodyOperationType", "NEW"),
    pQuery("entities", { queryString: opts.entitiesQuery }),
    plane,
  ]);
}

export function buildLinearPattern(opts: {
  name?: string;
  patternType?: string;
  entitiesQuery: string;
  directionQuery?: string;
  directionIds?: string[];
  distance: number;
  instanceCount: number;
  opposite?: boolean;
}): Feature {
  const direction = opts.directionIds?.length
    ? pQuery("directionOne", { deterministicIds: opts.directionIds })
    : pQuery("directionOne", { queryString: opts.directionQuery });
  return featureCall("linearPattern", opts.name ?? "Linear Pattern", [
    pEnum("patternType", "PatternType", opts.patternType ?? "PART"),
    pEnum("operationType", "NewBodyOperationType", "NEW"),
    pQuery("entities", { queryString: opts.entitiesQuery }),
    direction,
    pBool("oppositeDirection", opts.opposite ?? false),
    pQuantity("distance", opts.distance),
    pQuantity("instanceCount", opts.instanceCount, "", { isInteger: true }),
    pBool("hasSecondDir", false),
  ]);
}

export function buildCircularPattern(opts: {
  name?: string;
  patternType?: string;
  entitiesQuery: string;
  axisQuery?: string;
  axisIds?: string[];
  instanceCount: number;
  angle?: number;
  equalSpacing?: boolean;
}): Feature {
  const axis = opts.axisIds?.length
    ? pQuery("axis", { deterministicIds: opts.axisIds })
    : pQuery("axis", { queryString: opts.axisQuery });
  return featureCall("circularPattern", opts.name ?? "Circular Pattern", [
    pEnum("patternType", "PatternType", opts.patternType ?? "PART"),
    pEnum("operationType", "NewBodyOperationType", "NEW"),
    pQuery("entities", { queryString: opts.entitiesQuery }),
    axis,
    pQuantity("angle", opts.angle ?? 360, "deg"),
    pQuantity("instanceCount", opts.instanceCount, "", { isInteger: true }),
    pBool("equalSpace", opts.equalSpacing ?? true),
  ]);
}

/** Construction plane offset from a default plane, a face, or a selected plane. */
export function buildOffsetPlane(opts: {
  name?: string;
  basePlane?: string;
  basePlaneIds?: string[];
  basePlaneQuery?: string;
  offset?: number;
}): Feature {
  let base: Feature;
  if (opts.basePlaneIds?.length) base = pQuery("entities", { deterministicIds: opts.basePlaneIds });
  else if (opts.basePlaneQuery) base = pQuery("entities", { queryString: opts.basePlaneQuery });
  else base = pQuery("entities", { deterministicIds: [planeId(opts.basePlane ?? "Front")] });
  // Onshape rejects a negative offset ("does not match its feature spec"): the
  // magnitude goes in `offset` and the sign into `oppositeDirection`.
  const offset = opts.offset ?? unitDefault(25, 1);
  return featureCall("cPlane", opts.name ?? "Plane", [
    pEnum("cplaneType", "CPlaneType", "OFFSET"),
    base,
    pQuantity("offset", Math.abs(offset)),
    pBool("oppositeDirection", offset < 0),
  ]);
}
