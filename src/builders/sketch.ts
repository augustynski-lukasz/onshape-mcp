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
  constraintType: "PERPENDICULAR" | "PARALLEL" | "COINCIDENT";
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

export function buildCircleSketch(input: {
  name: string;
  plane: string;
  center: Point2;
  radius: number;
  planeFeatureId?: string;
  /** Part Studio variable that drives the diameter instead of the literal. */
  diameterVariable?: string;
  /** Leave the circle undimensioned (upstream behaviour). */
  undimensioned?: boolean;
}): Feature {
  return sketchFeature({
    ...input,
    entities: [circleEntity("circle.1", input.center, input.radius)],
    constraints: circleDiameterDimension("circle.1", input.radius, {
      variable: input.diameterVariable,
      skip: input.undimensioned,
    }),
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
  type: "line" | "circle" | "rectangle" | "arc" | "spline" | "point" | "ellipse" | "conic" | "bezier" | "bspline";
  rho?: number;
  degree?: number;
  knots?: number[];
  isPeriodic?: boolean;
  minorRadius?: number;
  rotation?: number;
  construction?: boolean;
  start?: unknown;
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
    relation.type === "horizontal" || relation.type === "vertical"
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
            : "COINCIDENT",
          first: String(relation.first),
          second: String(relation.second),
        }),
  );
  return sketchFeature({ ...input, entities: out, constraints });
}

export interface SketchRelationSpec {
  type: "coincident" | "parallel" | "perpendicular" | "horizontal" | "vertical";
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
