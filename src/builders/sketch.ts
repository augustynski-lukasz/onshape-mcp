/** Sketch payloads. Derived from onshape-cli (MIT, see NOTICE).
 *
 * All input lengths are in the boundary unit (ONSHAPE_LENGTH_UNIT); Onshape stores
 * metres, so every coordinate goes through toMeters(). Sketches are emitted without constraints: the geometry is
 * fully specified by coordinates, which is what a program wants. */

import { type Feature, parsePoint2, planeId, pQuery, toMeters } from "./params.js";
import { unitWord } from "../units.js";

export type Point2 = [number, number];

export function circleEntity(id: string, center: Point2, radius: number, isConstruction = false): Feature {
  if (radius <= 0) throw new Error("Circle radius must be positive.");
  return {
    btType: "BTMSketchCurve-4",
    entityId: id,
    centerId: `${id}.center`,
    geometry: {
      btType: "BTCurveGeometryCircle-115",
      radius: toMeters(radius),
      xCenter: toMeters(center[0]),
      yCenter: toMeters(center[1]),
      xDir: 1,
      yDir: 0,
      clockwise: false,
    },
    isConstruction,
  };
}

export function lineEntity(id: string, start: Point2, end: Point2, isConstruction = false): Feature {
  const x1 = toMeters(start[0]);
  const y1 = toMeters(start[1]);
  const dx = toMeters(end[0]) - x1;
  const dy = toMeters(end[1]) - y1;
  const length = Math.hypot(dx, dy);
  if (length === 0) throw new Error("Line start and end must be different.");
  return {
    btType: "BTMSketchCurveSegment-155",
    entityId: id,
    startPointId: `${id}.start`,
    endPointId: `${id}.end`,
    startParam: 0,
    endParam: length,
    geometry: {
      btType: "BTCurveGeometryLine-117",
      pntX: x1,
      pntY: y1,
      dirX: dx / length,
      dirY: dy / length,
    },
    isConstruction,
  };
}

/** Arc angles are degrees, counter-clockwise from +X. */
export function arcEntity(
  id: string,
  center: Point2,
  radius: number,
  startAngle: number,
  endAngle: number,
  isConstruction = false,
): Feature {
  if (radius <= 0) throw new Error("Arc radius must be positive.");
  return {
    btType: "BTMSketchCurveSegment-155",
    entityId: id,
    startPointId: `${id}.start`,
    endPointId: `${id}.end`,
    centerId: `${id}.center`,
    startParam: (startAngle * Math.PI) / 180,
    endParam: (endAngle * Math.PI) / 180,
    geometry: {
      btType: "BTCurveGeometryCircle-115",
      radius: toMeters(radius),
      xCenter: toMeters(center[0]),
      yCenter: toMeters(center[1]),
      xDir: 1,
      yDir: 0,
      clockwise: false,
    },
    isConstruction,
  };
}

/** A conic arc: a rational quadratic defined by start, apex (control) and end point plus
 *  the shape parameter `rho` — below 0.5 the curve is elliptic, 0.5 parabolic, above 0.5
 *  hyperbolic. Unlike a spline it is an exact primitive, so a profile can be built from a
 *  couple of them. */
export function conicEntity(
  id: string,
  points: Point2[],
  rho = 0.5,
  isConstruction = false,
): Feature {
  if (points.length !== 3) throw new Error("A conic needs exactly three points: start, apex, end.");
  if (!(rho > 0 && rho < 1)) throw new Error("Conic rho must be between 0 and 1 (exclusive).");
  return {
    btType: "BTMSketchCurveSegment-155",
    entityId: id,
    startPointId: `${id}.start`,
    endPointId: `${id}.end`,
    startParam: 0,
    endParam: 1,
    geometry: {
      btType: "BTCurveGeometryConic-2284",
      points: points.flatMap((point) => [toMeters(point[0]), toMeters(point[1])]),
      rho,
    },
    isConstruction,
  };
}

/** A control-point spline, or a Bezier when `isBezier` is set.
 *
 *  A Bezier is not a separate geometry: it is this type with degree 3 and the knot vector
 *  0,0,0,0,1,1,1,1 (no interior knots), which the `isBezier` flag records. Field names come
 *  from the generated API client: `BTCurveGeometrySpline-118` carries controlPoints (flat),
 *  controlPointCount, degree, knots, isPeriodic, isRational. */
export function bsplineEntity(
  id: string,
  controlPoints: Point2[],
  opts: { degree?: number; isBezier?: boolean; isPeriodic?: boolean; knots?: number[]; isConstruction?: boolean } = {},
): Feature {
  const degree = opts.degree ?? 3;
  const isBezier = Boolean(opts.isBezier);
  if (controlPoints.length < degree + 1) {
    throw new Error(`A degree ${degree} spline needs at least ${degree + 1} control points.`);
  }
  const knotCount = controlPoints.length + degree + 1;
  const knots = opts.knots ?? (isBezier
    ? [...Array(degree + 1).fill(0), ...Array(degree + 1).fill(1)]
    : Array.from({ length: knotCount }, (_, i) => {
        const inner = knotCount - 2 * (degree + 1);
        if (i <= degree) return 0;
        if (i >= degree + 1 + inner) return 1;
        return (i - degree) / (inner + 1);
      }));
  if (knots.length !== knotCount) {
    throw new Error(`Expected ${knotCount} knots for ${controlPoints.length} control points at degree ${degree}.`);
  }
  return {
    btType: "BTMSketchCurveSegment-155",
    entityId: id,
    startPointId: `${id}.start`,
    endPointId: `${id}.end`,
    startParam: knots[degree],
    endParam: knots[controlPoints.length],
    geometry: {
      btType: isBezier ? "BTCurveGeometryControlPointSpline-2197" : "BTCurveGeometrySpline-118",
      isBezier,
      controlPointCount: controlPoints.length,
      controlPoints: controlPoints.flatMap((point) => [toMeters(point[0]), toMeters(point[1])]),
      degree,
      knots,
      isPeriodic: Boolean(opts.isPeriodic),
      isRational: false,
    },
    isConstruction: Boolean(opts.isConstruction),
  };
}

/** An interpolated spline: the curve passes through every given point, which is
 *  what a profile wants (control-point splines only pull toward them).
 *
 *  A closed profile is sent as a periodic curve — one edge around the whole loop —
 *  so a loft sees a single edge per section instead of a chain of segments.
 *  Lengths are boundary units; Onshape stores metres. */
export function splineEntity(
  id: string,
  points: Point2[],
  opts: { closed?: boolean; isConstruction?: boolean } = {},
): Feature {
  const closed = Boolean(opts.closed);
  if (points.length < (closed ? 3 : 2)) {
    throw new Error(`A ${closed ? "closed" : "open"} spline needs at least ${closed ? 3 : 2} points.`);
  }
  // Shape copied from a spline Onshape itself wrote (sketch reference, feature 5):
  // one internal id per interpolation point plus the two handles, and an entity-level
  // parameter set that carries the periodic flag, the point count and a per-point
  // "has internal handle" boolean. Without those parameters the sketch is accepted but
  // the profile stays open and nothing can be extruded from it.
  const internalIds = [
    ...points.map((_, index) => `${id}.${index}.internal`),
    `${id}.startHandle`,
    `${id}.endHandle`,
  ];
  const pBool = (parameterId: string, value: boolean): Feature => ({
    btType: "BTMParameterBoolean-144",
    parameterId,
    value,
  });
  return {
    btType: "BTMSketchCurveSegment-155",
    entityId: id,
    startPointId: `${id}.start`,
    endPointId: `${id}.end`,
    startParam: 0,
    endParam: 1,
    internalIds,
    geometry: {
      btType: "BTCurveGeometryInterpolatedSpline-116",
      interpolationPoints: points.flatMap((point) => [toMeters(point[0]), toMeters(point[1])]),
      isPeriodic: closed,
    },
    parameters: [
      pBool("geometryIsPeriodic", closed),
      pBool(".hasHandlesInSketch", false),
      ...points.map((_, index) => pBool(`.${index}.hasInternalHandle`, false)),
      {
        btType: "BTMParameterQuantity-147",
        parameterId: "splinePointParamCount",
        expression: "0",
        isInteger: false,
      },
      {
        btType: "BTMParameterQuantity-147",
        parameterId: "splinePointCount",
        expression: "0",
        isInteger: false,
      },
    ],
    isConstruction: Boolean(opts.isConstruction),
  };
}

/** A bare sketch point, optionally construction. Useful as a datum or as a
 *  reference the sketch geometry is dimensioned against. */
export function pointEntity(id: string, point: Point2, isConstruction = false): Feature {
  return {
    btType: "BTMSketchPoint-158",
    entityId: id,
    isUserPoint: true,
    x: toMeters(point[0]),
    y: toMeters(point[1]),
    isConstruction,
  };
}

/** A driving dimension. Onshape carries dimensions in a sketch's `constraints`
 *  list as BTMSketchConstraint-2 entries, with the value in an `expression`
 *  ("60 mm", "#wall") so it stays parametric. */
export function pDimension(opts: {
  id: string;
  constraintType: "LENGTH" | "DIAMETER" | "RADIUS";
  target: string;
  expression: string;
  parameterId?: string;
}): Feature {
  return {
    btType: "BTMSketchConstraint-2",
    constraintType: opts.constraintType,
    entityId: opts.id,
    parameters: [
      { btType: "BTMParameterString-149", value: opts.target, parameterId: "localFirst" },
      { btType: "BTMParameterEnum-145", value: "MINIMUM", enumName: "DimensionDirection", parameterId: "direction" },
      {
        btType: "BTMParameterQuantity-147",
        expression: opts.expression,
        parameterId: opts.parameterId ?? "length",
        isInteger: false,
      },
      { btType: "BTMParameterEnum-145", value: "ALIGNED", enumName: "DimensionAlignment", parameterId: "alignment" },
    ],
  };
}

/** Distance between two sketch entities, in the form the UI writes it.
 *
 *  The two `DimensionHalfSpace` enums are what make the dimension stable: they tell the solver which
 *  side of each line to measure from. Without them the distance is taken between the nearest
 *  endpoints, so after a fillet radius change the reference flips and the solver rejects the edit —
 *  the dimension appears "baked into" the geometry with nothing visible in the UI. */
export function pDistance(opts: {
  id: string;
  first: string;
  second: string;
  expression: string;
  halfSpace0: "LEFT" | "RIGHT";
  halfSpace1: "LEFT" | "RIGHT";
}): Feature {
  const halfSpace = (parameterId: string, value: "LEFT" | "RIGHT"): Feature => ({
    btType: "BTMParameterEnum-145",
    enumName: "DimensionHalfSpace",
    value,
    parameterId,
  });
  return {
    btType: "BTMSketchConstraint-2",
    constraintType: "DISTANCE",
    entityId: opts.id,
    parameters: [
      { btType: "BTMParameterString-149", value: opts.first, parameterId: "localFirst" },
      { btType: "BTMParameterString-149", value: opts.second, parameterId: "localSecond" },
      { btType: "BTMParameterEnum-145", value: "MINIMUM", enumName: "DimensionDirection", parameterId: "direction" },
      { btType: "BTMParameterQuantity-147", expression: opts.expression, parameterId: "length", isInteger: false },
      halfSpace("halfSpace0", opts.halfSpace0),
      halfSpace("halfSpace1", opts.halfSpace1),
      { btType: "BTMParameterQuantity-147", expression: "0", parameterId: "labelRatio", isInteger: false },
      { btType: "BTMParameterQuantity-147", expression: "0", parameterId: "labelDistance", isInteger: false },
    ],
  };
}

/** Distance between two sketch points (a corner and a fillet's visualSharp, say). Points need no
 *  half-space enums — the measurement is the straight line between them — which is why the UI
 *  retargets a filleted rectangle's width/height onto corner points instead of writing LENGTH. */
export function pPointDistance(opts: { id: string; first: string; second: string; expression: string }): Feature {
  return {
    btType: "BTMSketchConstraint-2",
    constraintType: "DISTANCE",
    entityId: opts.id,
    parameters: [
      { btType: "BTMParameterString-149", value: opts.first, parameterId: "localFirst" },
      { btType: "BTMParameterString-149", value: opts.second, parameterId: "localSecond" },
      { btType: "BTMParameterEnum-145", value: "MINIMUM", enumName: "DimensionDirection", parameterId: "direction" },
      { btType: "BTMParameterQuantity-147", expression: opts.expression, parameterId: "length", isInteger: false },
      { btType: "BTMParameterQuantity-147", expression: "0", parameterId: "labelRatio", isInteger: false },
      { btType: "BTMParameterQuantity-147", expression: "0", parameterId: "labelDistance", isInteger: false },
    ],
  };
}

/** Circle through three points, the way the UI's "3 point circle" tool computes it.
 *  The three points are not stored: the UI discards them and keeps only centre + radius.
 *  Throws when the points are collinear or two of them coincide — there is no circle then. */
export function circumcircleOf(a: Point2, b: Point2, c: Point2): { center: Point2; radius: number } {
  const [ax, ay] = a;
  const [bx, by] = b;
  const [cx, cy] = c;
  const d = 2 * (ax * (by - cy) + bx * (cy - ay) + cx * (ay - by));
  const scale = Math.max(Math.hypot(ax, ay), Math.hypot(bx, by), Math.hypot(cx, cy), 1);
  if (Math.abs(d) < 1e-9 * scale * scale) {
    throw new Error("Three-point circle needs three non-collinear, distinct points.");
  }
  const a2 = ax * ax + ay * ay;
  const b2 = bx * bx + by * by;
  const c2 = cx * cx + cy * cy;
  const center: Point2 = [
    (a2 * (by - cy) + b2 * (cy - ay) + c2 * (ay - by)) / d,
    (a2 * (cx - bx) + b2 * (ax - cx) + c2 * (bx - ax)) / d,
  ];
  const radius = Math.hypot(ax - center[0], ay - center[1]);
  if (!Number.isFinite(radius) || radius <= 0) {
    throw new Error("Three-point circle degenerated to a zero or infinite radius.");
  }
  return { center, radius };
}

/** A driving diameter on a circle entity.
 *
 *  It must be DIAMETER, not RADIUS: measured against a live Part Studio, a RADIUS
 *  constraint on this single-curve circle comes back OVERDEFINED with
 *  featureStatus WARNING ("some dimension expressions could not be evaluated"),
 *  while DIAMETER lands OK/UNDERDEFINED. The label parameters place the
 *  dimension text and are what Onshape itself writes. */
export function circleDiameterDimension(
  target: string,
  radius: number,
  opts: { variable?: string; skip?: boolean } = {},
): Feature[] {
  if (opts.skip) return [];
  const diameter = radius * 2;
  return [
    {
      btType: "BTMSketchConstraint-2",
      constraintType: "DIAMETER",
      entityId: `${target}.diameter`,
      parameters: [
        { btType: "BTMParameterString-149", value: target, parameterId: "localFirst" },
        {
          btType: "BTMParameterQuantity-147",
          expression: opts.variable ? `#${opts.variable}` : `${diameter} ${unitWord()}`,
          parameterId: "length",
          isInteger: false,
        },
        { btType: "BTMParameterQuantity-147", expression: "2.2", parameterId: "labelRatio", isInteger: false },
        { btType: "BTMParameterQuantity-147", expression: "1.25*rad", parameterId: "labelAngle", isInteger: false },
      ],
    },
  ];
}

/** A driving radius on a circle, in the form the UI writes a radius dimension. */
export function circleRadiusDimension(
  target: string,
  radius: number,
  opts: { variable?: string; skip?: boolean } = {},
): Feature[] {
  if (opts.skip) return [];
  return [
    {
      btType: "BTMSketchConstraint-2",
      constraintType: "RADIUS",
      entityId: `${target}.radius`,
      parameters: [
        { btType: "BTMParameterString-149", value: target, parameterId: "localFirst" },
        {
          btType: "BTMParameterQuantity-147",
          expression: opts.variable ? `#${opts.variable}` : `${radius} ${unitWord()}`,
          parameterId: "length",
          isInteger: false,
        },
        { btType: "BTMParameterEnum-145", value: "RADIAL", enumName: "RadiusDisplay", parameterId: "radiusDisplay" },
        { btType: "BTMParameterQuantity-147", expression: "2.2", parameterId: "labelRatio", isInteger: false },
        { btType: "BTMParameterQuantity-147", expression: "1.25*rad", parameterId: "labelAngle", isInteger: false },
      ],
    },
  ];
}

/** Width and height as driving dimensions on a rectangle's first two edges.
 *  `variable` names replace the literal so the sketch is driven by the Part
 *  Studio variable table instead of a number. */
export function rectangleDimensions(
  prefix: string,
  corner1: Point2,
  corner2: Point2,
  opts: { widthVariable?: string; heightVariable?: string; skip?: boolean } = {},
): Feature[] {
  if (opts.skip) return [];
  const width = Math.abs(corner2[0] - corner1[0]);
  const height = Math.abs(corner2[1] - corner1[1]);
  const dims: Feature[] = [];
  if (width > 0) {
    dims.push(
      pDimension({
        id: `${prefix}.width`,
        constraintType: "LENGTH",
        target: `${prefix}.0`,
        expression: opts.widthVariable ? `#${opts.widthVariable}` : `${width} ${unitWord()}`,
      }),
    );
  }
  if (height > 0) {
    dims.push(
      pDimension({
        id: `${prefix}.height`,
        constraintType: "LENGTH",
        target: `${prefix}.1`,
        expression: opts.heightVariable ? `#${opts.heightVariable}` : `${height} ${unitWord()}`,
      }),
    );
  }
  return dims;
}

/** Two-entity geometric constraint, the shape Onshape stores for
 *  perpendicular/parallel/coincident relations between sketch entities. */
export function pPairConstraint(opts: {
  id: string;
  constraintType: "PERPENDICULAR" | "PARALLEL" | "COINCIDENT" | "TANGENT";
  first: string;
  second: string;
}): Feature {
  return {
    btType: "BTMSketchConstraint-2",
    constraintType: opts.constraintType,
    entityId: opts.id,
    parameters: [
      { btType: "BTMParameterString-149", value: opts.first, parameterId: "localFirst" },
      { btType: "BTMParameterString-149", value: opts.second, parameterId: "localSecond" },
    ],
  };
}

/** One-entity constraint (horizontal/vertical), which is what keeps a
 *  dimensioned rectangle square as it is edited. */
export function pSingleConstraint(opts: {
  id: string;
  constraintType: "HORIZONTAL" | "VERTICAL";
  target: string;
}): Feature {
  return {
    btType: "BTMSketchConstraint-2",
    constraintType: opts.constraintType,
    entityId: opts.id,
    parameters: [{ btType: "BTMParameterString-149", value: opts.target, parameterId: "localFirst" }],
  };
}

/** The relations a rectangle needs: horizontal bottom, vertical right,
 *  coincident corners, perpendicular and parallel opposite edges. Without them
 *  a width/height dimension leaves the four lines free to drift apart. */
export function rectangleConstraints(prefix: string, opts: { skip?: boolean } = {}): Feature[] {
  if (opts.skip) return [];
  const [bottom, right, top, left] = [`${prefix}.0`, `${prefix}.1`, `${prefix}.2`, `${prefix}.3`];
  return [
    pSingleConstraint({ id: `${prefix}.horizontal`, constraintType: "HORIZONTAL", target: bottom }),
    pSingleConstraint({ id: `${prefix}.vertical`, constraintType: "VERTICAL", target: right }),
    pPairConstraint({ id: `${prefix}.perpendicular`, constraintType: "PERPENDICULAR", first: bottom, second: right }),
    pPairConstraint({ id: `${prefix}.parallel.1`, constraintType: "PARALLEL", first: bottom, second: top }),
    pPairConstraint({ id: `${prefix}.parallel.2`, constraintType: "PARALLEL", first: left, second: right }),
    pPairConstraint({ id: `${prefix}.corner0`, constraintType: "COINCIDENT", first: `${bottom}.start`, second: `${left}.end` }),
    pPairConstraint({ id: `${prefix}.corner1`, constraintType: "COINCIDENT", first: `${bottom}.end`, second: `${right}.start` }),
    pPairConstraint({ id: `${prefix}.corner2`, constraintType: "COINCIDENT", first: `${top}.start`, second: `${right}.end` }),
    pPairConstraint({ id: `${prefix}.corner3`, constraintType: "COINCIDENT", first: `${top}.end`, second: `${left}.start` }),
  ];
}

export function rectangleEntities(prefix: string, corner1: Point2, corner2: Point2): Feature[] {
  const [x1, y1] = corner1;
  const [x2, y2] = corner2;
  if (x1 === x2 || y1 === y2) throw new Error("Rectangle corners must differ in both x and y.");
  const corners: Point2[] = [
    [x1, y1],
    [x2, y1],
    [x2, y2],
    [x1, y2],
  ];
  return corners.map((corner, index) => lineEntity(`${prefix}.${index}`, corner, corners[(index + 1) % 4]));
}

/** A sketch is planted on a named default plane, or on a face created by an
 *  earlier feature when planeFeatureId is given. */
function sketchPlaneParameter(plane: string, planeFeatureId?: string): Feature {
  if (planeFeatureId) {
    return pQuery("sketchPlane", {
      queryString: `query = qCreatedBy(makeId("${planeFeatureId}"), EntityType.FACE);`,
      featureId: planeFeatureId,
    });
  }
  return {
    btType: "BTMParameterQueryList-148",
    queries: [{ btType: "BTMIndividualQuery-138", deterministicIds: [planeId(plane)] }],
    parameterId: "sketchPlane",
  };
}

export function sketchFeature(input: {
  name: string;
  plane: string;
  entities: Feature[];
  planeFeatureId?: string;
  constraints?: Feature[];
}): Feature {
  if (!input.entities.length) throw new Error("A sketch needs at least one entity.");
  return {
    feature: {
      btType: "BTMSketch-151",
      featureType: "newSketch",
      name: input.name,
      suppressed: false,
      parameters: [sketchPlaneParameter(input.plane, input.planeFeatureId)],
      entities: input.entities,
      constraints: input.constraints ?? [],
    },
  };
}

export function buildRectangleSketch(input: {
  name: string;
  plane: string;
  corner1: Point2;
  corner2: Point2;
  planeFeatureId?: string;
  /** Drive the width/height from Part Studio variables instead of the literal. */
  widthVariable?: string;
  heightVariable?: string;
  /** Leave the sketch undimensioned (upstream behaviour). */
  undimensioned?: boolean;
}): Feature {
  return sketchFeature({
    ...input,
    entities: rectangleEntities("rect", input.corner1, input.corner2),
    constraints: [
      ...rectangleConstraints("rect", { skip: input.undimensioned }),
      ...rectangleDimensions("rect", input.corner1, input.corner2, {
        widthVariable: input.widthVariable,
        heightVariable: input.heightVariable,
        skip: input.undimensioned,
      }),
    ],
  });
}

/** Geometric relations a UI tool records as its own: `TANGENT` and `EQUAL` are what a
 *  Sketch fillet writes, and every generated constraint carries `sketchToolType: "FILLET"`
 *  so the UI re-opens the Fillet dialog on that arc instead of offering a bare radius. */
export function pRelation(opts: {
  id: string;
  constraintType: "TANGENT" | "EQUAL";
  first: string;
  second: string;
  sketchToolType?: string;
}): Feature {
  return {
    btType: "BTMSketchConstraint-2",
    constraintType: opts.constraintType,
    entityId: opts.id,
    parameters: [
      { btType: "BTMParameterString-149", value: opts.first, parameterId: "localFirst" },
      { btType: "BTMParameterString-149", value: opts.second, parameterId: "localSecond" },
      ...(opts.sketchToolType
        ? [{ btType: "BTMParameterString-149", value: opts.sketchToolType, parameterId: "sketchToolType" }]
        : []),
    ],
  };
}

/** Ties an entity to the part origin. Onshape writes this as a coincidence whose second
 *  side is the external origin reference (`externalSecond`, no local value), which is why a
 *  profile anchored this way stays centred when a dimension changes. */
export function pOriginTie(opts: {
  id: string;
  constraintType: "COINCIDENT" | "VERTICAL";
  target: string;
}): Feature {
  return {
    btType: "BTMSketchConstraint-2",
    constraintType: opts.constraintType,
    entityId: opts.id,
    parameters: [
      { btType: "BTMParameterString-149", value: opts.target, parameterId: "localFirst" },
      // the origin is referenced as a query on its deterministic id, not as coordinates;
      // Onshape writes exactly this shape (BTMParameterQueryList + BTMIndividualQuery)
      {
        btType: "BTMParameterQueryList-148",
        parameterId: "externalSecond",
        queries: [{ btType: "BTMIndividualQuery-138", deterministicIds: ["IB"] }],
      },
    ],
  };
}

export type RectangleCorner = "bl" | "br" | "tr" | "tl";

/** A rectangle in the form a UI tool writes it, with optional filleted corners.
 *
 *  Geometry: four lines trimmed back to the tangency points, one arc and one
 *  `.visualSharp` point per filleted corner (the point remembers the square corner so the
 *  fillet can be undone). Constraints: the usual orientation set, `COINCIDENT` on the corners
 *  that were not filleted, and per filleted corner four `COINCIDENT` plus two `TANGENT`; a
 *  single `RADIUS` covers the first fillet and `EQUAL` ties the rest when the radii match.
 *  `anchor: "center"` adds the tool's `.middle` point, two `MIDPOINT` relations and the tie
 *  to the origin — that is what keeps the rectangle symmetric under a width change. */
export function buildToolRectangleSketch(input: {
  name: string;
  plane: string;
  corner1: Point2;
  corner2: Point2;
  planeFeatureId?: string;
  anchor?: "corner" | "center";
  fillets?: Array<{ corner: RectangleCorner; radius: number }>;
  /** Nominal width/height as DISTANCE between opposite sides. Defaults to on for a plain
   *  rectangle and off once corners are filleted: with fillets the distance dimension measures
   *  between the nearest trimmed endpoints, so moving one tangency point can flip its reference
   *  and the solver then rejects a single-radius edit (measured). */
  sizeDimensions?: boolean;
  widthVariable?: string;
  heightVariable?: string;
  undimensioned?: boolean;
}): Feature {
  const [x1, y1] = [Math.min(input.corner1[0], input.corner2[0]), Math.min(input.corner1[1], input.corner2[1])];
  const [x2, y2] = [Math.max(input.corner1[0], input.corner2[0]), Math.max(input.corner1[1], input.corner2[1])];
  if (x1 === x2 || y1 === y2) throw new Error("Rectangle corners must differ in both x and y.");

  const fillets = input.fillets ?? [];
  const radius = (corner: RectangleCorner): number => fillets.find((f) => f.corner === corner)?.radius ?? 0;
  const corners: Record<RectangleCorner, Point2> = { bl: [x1, y1], br: [x2, y1], tr: [x2, y2], tl: [x1, y2] };

  // Arc angle ranges, chosen so each arc starts on one adjacent side and ends on the other.
  // Getting this pairing wrong is silent: the solver simply drags the geometry to satisfy the
  // coincidences and the bbox comes out a fraction of a millimetre too large.
  const angles: Record<RectangleCorner, [number, number]> = { bl: [180, 270], br: [270, 360], tr: [0, 90], tl: [90, 180] };
  const centreOf = (corner: RectangleCorner): Point2 => {
    const r = radius(corner);
    const [cx, cy] = corners[corner];
    return [cx + (corner === "br" || corner === "tr" ? -r : r), cy + (corner === "tl" || corner === "tr" ? -r : r)];
  };
  const arcPoint = (corner: RectangleCorner, which: "start" | "end"): Point2 => {
    const [cx, cy] = centreOf(corner);
    const r = radius(corner);
    const [a1, a2] = angles[corner];
    const deg = which === "start" ? a1 : a2;
    return [cx + r * Math.cos((deg * Math.PI) / 180), cy + r * Math.sin((deg * Math.PI) / 180)];
  };

  const sides: Array<{ id: string; start: Point2; end: Point2 }> = [
    { id: "bottom", start: radius("bl") > 0 ? arcPoint("bl", "end") : [x1, y1], end: radius("br") > 0 ? arcPoint("br", "start") : [x2, y1] },
    { id: "right", start: radius("br") > 0 ? arcPoint("br", "end") : [x2, y1], end: radius("tr") > 0 ? arcPoint("tr", "start") : [x2, y2] },
    { id: "top", start: radius("tr") > 0 ? arcPoint("tr", "end") : [x2, y2], end: radius("tl") > 0 ? arcPoint("tl", "start") : [x1, y2] },
    { id: "left", start: radius("tl") > 0 ? arcPoint("tl", "end") : [x1, y2], end: radius("bl") > 0 ? arcPoint("bl", "start") : [x1, y1] },
  ];

  const entities: Feature[] = sides.map((side) => lineEntity(`rect.${side.id}`, side.start, side.end));
  const constraints: Feature[] = [
    pSingleConstraint({ id: "rect.horizontal", constraintType: "HORIZONTAL", target: "rect.bottom" }),
    pPairConstraint({ id: "rect.perpendicular", constraintType: "PERPENDICULAR", first: "rect.bottom", second: "rect.right" }),
    pPairConstraint({ id: "rect.parallel.1", constraintType: "PARALLEL", first: "rect.top", second: "rect.bottom" }),
    pPairConstraint({ id: "rect.parallel.2", constraintType: "PARALLEL", first: "rect.left", second: "rect.right" }),
  ];

  // which side backs each arc endpoint, and which two sides meet at the corner
  const attach: Record<RectangleCorner, { startSide: string; endSide: string; lines: [string, string] }> = {
    bl: { startSide: "rect.left.end", endSide: "rect.bottom.start", lines: ["rect.bottom", "rect.left"] },
    br: { startSide: "rect.bottom.end", endSide: "rect.right.start", lines: ["rect.bottom", "rect.right"] },
    tr: { startSide: "rect.right.end", endSide: "rect.top.start", lines: ["rect.right", "rect.top"] },
    tl: { startSide: "rect.top.end", endSide: "rect.left.start", lines: ["rect.top", "rect.left"] },
  };

  const sharpIndex = new Map<RectangleCorner, number>();
  let filletIndex = 0;
  for (const corner of ["bl", "br", "tr", "tl"] as RectangleCorner[]) {
    const r = radius(corner);
    if (r <= 0) {
      const { startSide, endSide } = attach[corner];
      constraints.push(pPairConstraint({ id: `rect.corner.${corner}`, constraintType: "COINCIDENT", first: startSide, second: endSide }));
      continue;
    }
    const arc = `fillet.${filletIndex}.0.filletArc`;
    const sharp = `fillet.${filletIndex}.0.visualSharp`;
    sharpIndex.set(corner, filletIndex);
    const fid = `fillet.${filletIndex}`;
    const [a1, a2] = angles[corner];
    entities.push(pointEntity(sharp, corners[corner], false));
    entities.push(arcEntity(arc, centreOf(corner), r, a1, a2));
    const { startSide, endSide, lines } = attach[corner];
    const filletRelations: Feature[] = [
      pPairConstraint({ id: `${fid}.sharpA`, constraintType: "COINCIDENT", first: sharp, second: lines[0] }),
      pPairConstraint({ id: `${fid}.sharpB`, constraintType: "COINCIDENT", first: sharp, second: lines[1] }),
      pPairConstraint({ id: `${fid}.arcStart`, constraintType: "COINCIDENT", first: `${arc}.start`, second: startSide }),
      pPairConstraint({ id: `${fid}.arcEnd`, constraintType: "COINCIDENT", first: `${arc}.end`, second: endSide }),
      pRelation({ id: `${fid}.tangentA`, constraintType: "TANGENT", first: lines[0], second: arc }),
      pRelation({ id: `${fid}.tangentB`, constraintType: "TANGENT", first: lines[1], second: arc }),
    ];
    for (const c of filletRelations) {
      (c.parameters as Array<Record<string, unknown>>).push({
        btType: "BTMParameterString-149",
        value: "FILLET",
        parameterId: "sketchToolType",
      });
    }
    constraints.push(...filletRelations);

    {
      constraints.push({
        btType: "BTMSketchConstraint-2",
        constraintType: "RADIUS",
        entityId: `${fid}.radius`,
        parameters: [
          { btType: "BTMParameterString-149", value: arc, parameterId: "localFirst" },
          { btType: "BTMParameterQuantity-147", expression: `${r} ${unitWord()}`, parameterId: "length", isInteger: false },
          { btType: "BTMParameterEnum-145", value: "RADIAL", enumName: "RadiusDisplay", parameterId: "radiusDisplay" },
          { btType: "BTMParameterString-149", value: "FILLET", parameterId: "sketchToolType" },
        ],
      });
    }
    filletIndex += 1;
  }

  // A trimmed side is shorter than the nominal rectangle, so a LENGTH dimension on it, or a
  // DISTANCE between sides, either over-constrains the sketch or tilts the solve. The UI's own
  // answer, read back from a filleted rectangle, is to dimension between *corner points*: each
  // fillet's visualSharp sits exactly on the nominal corner, so the straight distance between two
  // of them is the full side length and stays valid at any radius (measured: WELL_DEFINED, both
  // radii editable afterwards).
  if (!input.undimensioned && fillets.length === 0) {
    const width = Math.abs(input.corner2[0] - input.corner1[0]);
    const height = Math.abs(input.corner2[1] - input.corner1[1]);
    const widthExpression = input.widthVariable ? `#${input.widthVariable}` : `${width} ${unitWord()}`;
    const heightExpression = input.heightVariable ? `#${input.heightVariable}` : `${height} ${unitWord()}`;
    if (fillets.length === 0) {
      constraints.push(
        pDimension({ id: "rect.width", constraintType: "LENGTH", target: "rect.bottom", expression: widthExpression }),
        pDimension({ id: "rect.height", constraintType: "LENGTH", target: "rect.right", expression: heightExpression }),
      );
    } else {
      const cornerPoint = (corner: RectangleCorner): string => {
        const index = sharpIndex.get(corner);
        if (index !== undefined) return `fillet.${index}.0.visualSharp`;
        return corner === "bl" ? "rect.bottom.start"
          : corner === "br" ? "rect.bottom.end"
          : corner === "tr" ? "rect.right.end"
          : "rect.top.end";
      };
      constraints.push(
        pPointDistance({ id: "rect.width", first: cornerPoint("bl"), second: cornerPoint("br"), expression: widthExpression }),
        pPointDistance({ id: "rect.height", first: cornerPoint("tl"), second: cornerPoint("bl"), expression: heightExpression }),
      );
    }
  }

  if ((input.anchor ?? (fillets.length ? "corner" : "center")) === "center") {
    const middle: Point2 = [(x1 + x2) / 2, (y1 + y2) / 2];
    entities.push(pointEntity("rect.middle", middle, false));
    constraints.push(
      { btType: "BTMSketchConstraint-2", constraintType: "MIDPOINT", entityId: "rect.midpoint.h",
        parameters: [
          { btType: "BTMParameterString-149", value: "rect.middle", parameterId: "localMidpoint" },
          { btType: "BTMParameterString-149", value: "rect.top.end", parameterId: "localEntity1" },
          { btType: "BTMParameterString-149", value: "rect.bottom.start", parameterId: "localEntity2" },
        ] },
      pOriginTie({ id: "rect.origin", constraintType: "COINCIDENT", target: "rect.middle" }),
    );
  } else {
    // corner anchor: pin the first (bottom-left) corner to the origin, as the corner tool does
    constraints.push(pOriginTie({ id: "rect.origin", constraintType: "COINCIDENT", target: "rect.bottom.start" }));
  }

  return sketchFeature({ name: input.name, plane: input.plane, planeFeatureId: input.planeFeatureId, entities, constraints });
}

export function buildCircleSketch(input: {
  name: string;
  plane: string;
  planeFeatureId?: string;
  /** "center" takes centre + radius; "three_point" takes three points on the circumference and
   *  keeps only the resulting circle, exactly as the UI does. */
  mode?: "center" | "three_point";
  center?: Point2;
  radius?: number;
  through?: Point2[];
  /** Part Studio variable that drives the diameter instead of the literal. */
  diameterVariable?: string;
  /** Which dimension to write; the UI's default for a circle is a diameter. */
  dimension?: "diameter" | "radius";
  /** "origin" ties the circle's centre to the sketch origin (see ref-pin-a-sketch). */
  pin?: "origin";
  /** Leave the circle undimensioned (upstream behaviour). */
  undimensioned?: boolean;
}): Feature {
  const mode = input.mode ?? "center";
  let center: Point2;
  let radius: number;
  if (mode === "three_point") {
    const points = input.through ?? [];
    if (points.length !== 3) throw new Error("three_point mode needs exactly three points in `through`.");
    ({ center, radius } = circumcircleOf(points[0], points[1], points[2]));
  } else {
    if (!input.center || input.radius === undefined) {
      throw new Error("center mode needs `center` and `radius`.");
    }
    center = input.center;
    radius = input.radius;
  }

  const constraints: Feature[] = [];
  if (input.pin === "origin") {
    constraints.push({
      btType: "BTMSketchConstraint-2",
      constraintType: "COINCIDENT",
      entityId: "circle.1.origin",
      parameters: [
        { btType: "BTMParameterString-149", value: "circle.1.center", parameterId: "localFirst" },
        {
          btType: "BTMParameterQueryList-148",
          parameterId: "externalSecond",
          queries: [{ btType: "BTMIndividualQuery-138", deterministicIds: ["IB"] }],
        },
      ],
    });
  }
  const dimension = input.dimension ?? "diameter";
  constraints.push(
    ...(dimension === "radius"
      ? circleRadiusDimension("circle.1", radius, { variable: input.diameterVariable, skip: input.undimensioned })
      : circleDiameterDimension("circle.1", radius, { variable: input.diameterVariable, skip: input.undimensioned })),
  );

  return sketchFeature({
    name: input.name,
    plane: input.plane,
    planeFeatureId: input.planeFeatureId,
    entities: [circleEntity("circle.1", center, radius)],
    constraints,
  });
}

export function buildLineSketch(input: {
  name: string;
  plane: string;
  start: Point2;
  end: Point2;
  planeFeatureId?: string;
}): Feature {
  return sketchFeature({ ...input, entities: [lineEntity("line.1", input.start, input.end)] });
}

/** A profile circle plus a construction line to revolve it around. */
export function buildCircleAxisSketch(input: {
  name: string;
  plane: string;
  center: Point2;
  radius: number;
  axisStart: Point2;
  axisEnd: Point2;
}): Feature {
  return sketchFeature({
    ...input,
    entities: [
      circleEntity("profile.circle", input.center, input.radius),
      lineEntity("axis.1", input.axisStart, input.axisEnd, true),
    ],
  });
}

export interface SketchEntitySpec {
  type: "line" | "circle" | "rectangle" | "arc" | "arc3" | "spline" | "point" | "ellipse" | "conic" | "bezier" | "bspline";
  rho?: number;
  degree?: number;
  knots?: number[];
  isPeriodic?: boolean;
  minorRadius?: number;
  rotation?: number;
  construction?: boolean;
  start?: unknown;
  middle?: unknown;
  end?: unknown;
  center?: unknown;
  radius?: number;
  corner1?: unknown;
  corner2?: unknown;
  startAngle?: number;
  endAngle?: number;
  points?: unknown;
  closed?: boolean;
}

/** Free-form sketch from a list of entity specs. */
export function buildSketchFromEntities(input: {
  name: string;
  plane: string;
  entities: SketchEntitySpec[];
  planeFeatureId?: string;
  /** Geometric relations between entity points, e.g. {type: "coincident",
   *  first: "e0.start", second: "e1.end"}. Two curves that merely share coordinates
   *  are still separate points, so a profile built from several curves needs these
   *  to close. */
  constraints?: SketchRelationSpec[];
}): Feature {
  const out: Feature[] = [];
  input.entities.forEach((entity, index) => {
    const id = `e${index}`;
    const construction = Boolean(entity.construction);
    switch (entity.type) {
      case "line":
        out.push(lineEntity(id, parsePoint2(entity.start), parsePoint2(entity.end), construction));
        break;
      case "circle":
        out.push(circleEntity(id, parsePoint2(entity.center), Number(entity.radius), construction));
        break;
      case "rectangle":
        out.push(...rectangleEntities(id, parsePoint2(entity.corner1), parsePoint2(entity.corner2)));
        break;
      case "arc":
        out.push(
          arcEntity(
            id,
            parsePoint2(entity.center),
            Number(entity.radius),
            Number(entity.startAngle ?? 0),
            Number(entity.endAngle ?? 90),
            construction,
          ),
        );
        break;
      case "arc3": {
        // three-point arc: the circle is the circumcircle of start/mid/end, and the sweep is chosen
        // so it passes through `mid` — the UI's "3 point arc" writes the same two angles.
        if (!entity.start || !entity.middle || !entity.end) {
          throw new Error("An arc3 needs start, middle and end points.");
        }
        const a = parsePoint2(entity.start);
        const b = parsePoint2(entity.middle);
        const c = parsePoint2(entity.end);
        const { center, radius } = circumcircleOf(a, b, c);
        const angle = (p: Point2) => {
          const deg = (Math.atan2(p[1] - center[1], p[0] - center[0]) * 180) / Math.PI;
          return deg < 0 ? deg + 360 : deg;
        };
        const [a0, am, a1] = [angle(a), angle(b), angle(c)];
        const ccwSweep = (from: number, to: number) => (to - from + 360) % 360;
        const throughMid = ccwSweep(a0, a1);
        const start = ccwSweep(a0, am) < throughMid ? a0 : a1;
        const end = start === a0 ? a1 : a0;
        out.push(arcEntity(id, center, radius, start, end, construction));
        break;
      }
      case "spline": {
        const points = (entity.points as unknown[] | undefined) ?? [];
        if (!points.length) throw new Error("A spline needs a points list.");
        out.push(
          splineEntity(id, points.map((point) => parsePoint2(point)), {
            closed: entity.closed,
            isConstruction: construction,
          }),
        );
        break;
      }
      case "ellipse":
        out.push(
          ellipseEntity(id, parsePoint2(entity.center), Number(entity.radius), Number(entity.minorRadius), {
            rotation: entity.rotation === undefined ? undefined : Number(entity.rotation),
            startAngle: entity.startAngle === undefined ? undefined : Number(entity.startAngle),
            endAngle: entity.endAngle === undefined ? undefined : Number(entity.endAngle),
            isConstruction: construction,
          }),
        );
        break;
      case "bezier":
      case "bspline":
        out.push(
          bsplineEntity(
            id,
            ((entity.points as unknown[] | undefined) ?? []).map((point) => parsePoint2(point)),
            {
              degree: entity.degree === undefined ? undefined : Number(entity.degree),
              isBezier: entity.type === "bezier",
              isPeriodic: entity.isPeriodic,
              knots: entity.knots as number[] | undefined,
              isConstruction: construction,
            },
          ),
        );
        break;
      case "conic":
        out.push(
          conicEntity(
            id,
            ((entity.points as unknown[] | undefined) ?? []).map((point) => parsePoint2(point)),
            entity.rho === undefined ? 0.5 : Number(entity.rho),
            construction,
          ),
        );
        break;
      case "point":
        out.push(pointEntity(id, parsePoint2(entity.center ?? entity.start), construction));
        break;
      default:
        throw new Error(
          `Unknown sketch entity type '${String(entity.type)}'. Use line, circle, rectangle, arc, spline, ellipse, conic, bezier, bspline, or point.`,
        );
    }
  });
  const constraints = (input.constraints ?? []).map((relation, index) =>
    relation.type === "pierce"
      ? {
          btType: "BTMSketchConstraint-2",
          constraintType: "PIERCE",
          entityId: `c${index}.pierce`,
          parameters: [
            { btType: "BTMParameterString-149", value: String(relation.first), parameterId: "localFirst" },
            {
              btType: "BTMParameterQueryList-148",
              parameterId: "externalSecond",
              queries: [
                {
                  btType: "BTMIndividualQuery-138",
                  queryString: `query = qCreatedBy(id + "${relation.second}", EntityType.EDGE);`,
                  queryStatement: null,
                  deterministicIds: [],
                },
              ],
            },
          ],
        }
      : relation.type === "horizontal" || relation.type === "vertical"
      ? pSingleConstraint({
          id: `c${index}.${relation.type}`,
          constraintType: relation.type === "horizontal" ? "HORIZONTAL" : "VERTICAL",
          target: String(relation.first),
        })
      : pPairConstraint({
          id: `c${index}.${relation.type}`,
          constraintType:
            relation.type === "parallel" ? "PARALLEL"
            : relation.type === "perpendicular" ? "PERPENDICULAR"
            : relation.type === "tangent" ? "TANGENT"
            : "COINCIDENT",
          first: String(relation.first),
          second: String(relation.second),
        }),
  );
  return sketchFeature({ ...input, entities: out, constraints });
}

export interface SketchRelationSpec {
  /** `pierce` ties a sketch point to an external curve (a feature id in `second`), which is what a
   *  sweep along a 3D curve needs before it will accept the profile. */
  type: "coincident" | "parallel" | "perpendicular" | "horizontal" | "vertical" | "tangent" | "pierce";
  first: string;
  second?: string;
}

/** A straight stem joined to a hooked arc — the classic swept-path test case. */
export function buildCandyCanePathSketch(input: {
  name: string;
  plane: string;
  x: number;
  bottom: number;
  straightHeight: number;
  hookRadius: number;
  hookAngle: number;
  segments: number;
}): Feature {
  const top = input.bottom + input.straightHeight;
  const center: Point2 = [input.x - input.hookRadius, top];
  const totalSegments = Math.max(2, Math.floor(input.segments));
  const arcLength = input.hookRadius * Math.abs((input.hookAngle * Math.PI) / 180);
  const straightShare = input.straightHeight / (input.straightHeight + arcLength);
  const straightSegments = Math.max(1, Math.round(totalSegments * straightShare));
  const arcSegments = Math.max(1, totalSegments - straightSegments);
  const entities: Feature[] = [];

  for (let index = 0; index < straightSegments; index += 1) {
    const y1 = input.bottom + (input.straightHeight * index) / straightSegments;
    const y2 = input.bottom + (input.straightHeight * (index + 1)) / straightSegments;
    entities.push(lineEntity(`path.stem.${index + 1}`, [input.x, y1], [input.x, y2]));
  }
  for (let index = 0; index < arcSegments; index += 1) {
    const start = (input.hookAngle * index) / arcSegments;
    const end = (input.hookAngle * (index + 1)) / arcSegments;
    entities.push(arcEntity(`path.hook.${index + 1}`, center, input.hookRadius, start, end));
  }
  return sketchFeature({ name: input.name, plane: input.plane, entities });
}
/** An ellipse, or an elliptical arc when startAngle/endAngle are given.
 *
 *  Geometry is `BTCurveGeometryEllipse-1189`: `radius` is the **major semi-axis**,
 *  `minorRadius` the minor one, and `xDir`/`yDir` a unit vector along the major axis
 *  (which is how the sketch rotates the ellipse). Dimensions for this entity are
 *  `MAJOR_DIAMETER` / `MINOR_DIAMETER`, not a plain DIAMETER. */
export function ellipseEntity(
  id: string,
  center: Point2,
  majorRadius: number,
  minorRadius: number,
  opts: { rotation?: number; startAngle?: number; endAngle?: number; isConstruction?: boolean } = {},
): Feature {
  if (majorRadius <= 0 || minorRadius <= 0) throw new Error("Ellipse radii must be positive.");
  if (minorRadius > majorRadius) throw new Error("Ellipse minor radius cannot exceed the major one.");
  const rotation = ((opts.rotation ?? 0) * Math.PI) / 180;
  const geometry = {
    btType: "BTCurveGeometryEllipse-1189",
    radius: toMeters(majorRadius),
    minorRadius: toMeters(minorRadius),
    xCenter: toMeters(center[0]),
    yCenter: toMeters(center[1]),
    xDir: Math.cos(rotation),
    yDir: Math.sin(rotation),
    clockwise: false,
  };
  const isArc = opts.startAngle !== undefined || opts.endAngle !== undefined;
  if (!isArc) {
    return {
      btType: "BTMSketchCurve-4",
      entityId: id,
      centerId: `${id}.center`,
      geometry,
      isConstruction: Boolean(opts.isConstruction),
    };
  }
  const start = ((opts.startAngle ?? 0) * Math.PI) / 180;
  const end = ((opts.endAngle ?? 360) * Math.PI) / 180;
  return {
    btType: "BTMSketchCurveSegment-155",
    entityId: id,
    startPointId: `${id}.start`,
    endPointId: `${id}.end`,
    centerId: `${id}.center`,
    startParam: start,
    endParam: end,
    geometry,
    isConstruction: Boolean(opts.isConstruction),
  };
}


/** Straight slot: two parallel lines capped by two semicircles, tangent at both ends.
 *
 *  `length` means the OVERALL length by default; with `mode: "center_to_center"` it is the distance
 *  between the two arc centres, which is how a bolt slot is dimensioned on a drawing. The area is
 *  `width · (overall − width) + π · (width/2)²`. */
export function buildSlotSketch(input: {
  name: string;
  plane: string;
  planeFeatureId?: string;
  length: number;
  width: number;
  mode?: "overall" | "center_to_center";
  centered?: boolean;
}): Feature {
  if (input.width <= 0) throw new Error("Slot width must be positive.");
  const overall = input.mode === "center_to_center" ? input.length + input.width : input.length;
  if (overall <= input.width) throw new Error("Slot overall length must exceed its width.");
  const r = input.width / 2;
  const x0 = input.centered ? -overall / 2 : 0;
  const left = x0 + r;
  const right = x0 + overall - r;

  const bottom = lineEntity("slot.bottom", [left, 0], [right, 0]);
  const top = lineEntity("slot.top", [right, input.width], [left, input.width]);
  // Each arc starts where one line ends and finishes where the other begins: the same pairing rule
  // as the sketch fillet, where a swapped pair is silently dragged by the solver.
  const leftArc = arcEntity("slot.left", [left, r], r, 90, 270);
  const rightArc = arcEntity("slot.right", [right, r], r, 270, 90);

  const constraints: Feature[] = [
    pSingleConstraint({ id: "slot.h.bottom", constraintType: "HORIZONTAL", target: "slot.bottom" }),
    pSingleConstraint({ id: "slot.h.top", constraintType: "HORIZONTAL", target: "slot.top" }),
    pPairConstraint({ id: "slot.c1", constraintType: "COINCIDENT", first: "slot.left.end", second: "slot.bottom.start" }),
    pPairConstraint({ id: "slot.c2", constraintType: "COINCIDENT", first: "slot.bottom.end", second: "slot.right.start" }),
    pPairConstraint({ id: "slot.c3", constraintType: "COINCIDENT", first: "slot.right.end", second: "slot.top.start" }),
    pPairConstraint({ id: "slot.c4", constraintType: "COINCIDENT", first: "slot.top.end", second: "slot.left.start" }),
    pRelation({ id: "slot.t1", constraintType: "TANGENT", first: "slot.bottom", second: "slot.left" }),
    pRelation({ id: "slot.t2", constraintType: "TANGENT", first: "slot.bottom", second: "slot.right" }),
    pRelation({ id: "slot.t3", constraintType: "TANGENT", first: "slot.top", second: "slot.left" }),
    pRelation({ id: "slot.t4", constraintType: "TANGENT", first: "slot.top", second: "slot.right" }),
    pRelation({ id: "slot.eq", constraintType: "EQUAL", first: "slot.left", second: "slot.right" }),
  ];
  return sketchFeature({ ...input, entities: [bottom, top, leftArc, rightArc], constraints });
}

/** Regular polygon: `sides` equal lines. `radius` is the vertex radius (inscribed in a circle);
 *  a circumscribed polygon divides it by cos(π/n) first, because that is what a drawing quotes. */
export function buildPolygonSketch(input: {
  name: string;
  plane: string;
  planeFeatureId?: string;
  sides: number;
  radius: number;
  rotation?: number;
  circumscribed?: boolean;
}): Feature {
  if (!Number.isInteger(input.sides) || input.sides < 3) throw new Error("A polygon needs at least 3 sides.");
  if (input.radius <= 0) throw new Error("Polygon radius must be positive.");
  const n = input.sides;
  const vertexRadius = input.circumscribed ? input.radius / Math.cos(Math.PI / n) : input.radius;
  const spin = ((input.rotation ?? 0) * Math.PI) / 180;
  const point = (k: number): Point2 => [
    vertexRadius * Math.cos(spin + (2 * Math.PI * k) / n),
    vertexRadius * Math.sin(spin + (2 * Math.PI * k) / n),
  ];
  const entities: Feature[] = [];
  for (let k = 0; k < n; k += 1) entities.push(lineEntity(`poly.${k}`, point(k), point(k + 1)));
  const constraints: Feature[] = [];
  for (let k = 1; k < n; k += 1) {
    constraints.push(pRelation({ id: `poly.eq.${k}`, constraintType: "EQUAL", first: "poly.0", second: `poly.${k}` }));
  }
  return sketchFeature({ ...input, entities, constraints });
}

/** Rectangle with chamfered corners: the four sides are trimmed and a straight cut line joins the
 *  trim points. Same corner order as the fillet version: bl, br, tr, tl. */
export function buildChamferRectangleSketch(input: {
  name: string;
  plane: string;
  planeFeatureId?: string;
  corner1: Point2;
  corner2: Point2;
  distance: number;
  corners?: Array<"bl" | "br" | "tr" | "tl">;
}): Feature {
  const [x1, y1] = [Math.min(input.corner1[0], input.corner2[0]), Math.min(input.corner1[1], input.corner2[1])];
  const [x2, y2] = [Math.max(input.corner1[0], input.corner2[0]), Math.max(input.corner1[1], input.corner2[1])];
  if (x1 === x2 || y1 === y2) throw new Error("Rectangle corners must differ in both x and y.");
  const d = input.distance;
  if (d <= 0) throw new Error("Chamfer distance must be positive.");
  if (2 * d >= Math.min(x2 - x1, y2 - y1)) throw new Error("Chamfer distance leaves no side length.");
  const wanted = new Set(input.corners ?? ["bl", "br", "tr", "tl"]);
  const at = (corner: "bl" | "br" | "tr" | "tl") => wanted.has(corner);

  const bottomStart: Point2 = at("bl") ? [x1 + d, y1] : [x1, y1];
  const bottomEnd: Point2 = at("br") ? [x2 - d, y1] : [x2, y1];
  const rightStart: Point2 = at("br") ? [x2, y1 + d] : [x2, y1];
  const rightEnd: Point2 = at("tr") ? [x2, y2 - d] : [x2, y2];
  const topStart: Point2 = at("tr") ? [x2 - d, y2] : [x2, y2];
  const topEnd: Point2 = at("tl") ? [x1 + d, y2] : [x1, y2];
  const leftStart: Point2 = at("tl") ? [x1, y2 - d] : [x1, y2];
  const leftEnd: Point2 = at("bl") ? [x1, y1 + d] : [x1, y1];

  const entities: Feature[] = [
    lineEntity("rect.bottom", bottomStart, bottomEnd),
    lineEntity("rect.right", rightStart, rightEnd),
    lineEntity("rect.top", topStart, topEnd),
    lineEntity("rect.left", leftStart, leftEnd),
  ];
  const constraints: Feature[] = [
    pSingleConstraint({ id: "rect.horizontal", constraintType: "HORIZONTAL", target: "rect.bottom" }),
    pPairConstraint({ id: "rect.horizontal.2", constraintType: "PARALLEL", first: "rect.top", second: "rect.bottom" }),
    pPairConstraint({ id: "rect.parallel.2", constraintType: "PARALLEL", first: "rect.left", second: "rect.right" }),
    pPairConstraint({ id: "rect.perpendicular", constraintType: "PERPENDICULAR", first: "rect.bottom", second: "rect.right" }),
  ];
  const cuts: Array<{ corner: "bl" | "br" | "tr" | "tl"; from: Point2; to: Point2 }> = [
    { corner: "bl", from: [x1, y1 + d], to: [x1 + d, y1] },
    { corner: "br", from: [x2 - d, y1], to: [x2, y1 + d] },
    { corner: "tr", from: [x2, y2 - d], to: [x2 - d, y2] },
    { corner: "tl", from: [x1 + d, y2], to: [x1, y2 - d] },
  ];
  for (const cut of cuts) {
    if (!at(cut.corner)) continue;
    entities.push(lineEntity(`chamfer.${cut.corner}`, cut.from, cut.to));
    constraints.push(
      pPairConstraint({ id: `chamfer.${cut.corner}.a`, constraintType: "COINCIDENT", first: `chamfer.${cut.corner}.start`, second: sidePoint(cut.corner, "from") }),
      pPairConstraint({ id: `chamfer.${cut.corner}.b`, constraintType: "COINCIDENT", first: `chamfer.${cut.corner}.end`, second: sidePoint(cut.corner, "to") }),
    );
  }
  return sketchFeature({ ...input, entities, constraints });
}

function sidePoint(corner: "bl" | "br" | "tr" | "tl", end: "from" | "to"): string {
  const map: Record<string, string> = {
    "bl.from": "rect.left.end", "bl.to": "rect.bottom.start",
    "br.from": "rect.bottom.end", "br.to": "rect.right.start",
    "tr.from": "rect.right.end", "tr.to": "rect.top.start",
    "tl.from": "rect.top.end", "tl.to": "rect.left.start",
  };
  return map[`${corner}.${end}`];
}
