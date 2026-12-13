# Sketch entity payloads and how a loop closes

layer: ref
applies_to: generic
tools: onshape_create_sketch, onshape_get_sketch_info
requires: nothing
depends_on: —

Reference for `onshape_create_sketch.entities` and `onshape_create_sketch.constraints`. Lengths in
the boundary unit (mm by default) and converted to metres by the server; angles in degrees except
where noted.

## Entities

| `type` | Fields | Geometry written | Behaviour |
| --- | --- | --- | --- |
| `line` | `start`, `end` | `BTCurveGeometryLine-117` | |
| `circle` | `center`, `radius` | `BTCurveGeometryCircle-115` | one closed edge |
| `rectangle` | `corner1`, `corner2` | four lines | polyline: carries ~50 collinear triples at 80 points |
| `arc` | `center`, `radius`, `start_angle`, `end_angle` | `-Circle-115` + `startParam`/`endParam` **in radians** | |
| `ellipse` | `center`, `radius` (major semi-axis), `minor_radius`, `rotation` | `BTCurveGeometryEllipse-1189` | closed edge; add `start_angle`/`end_angle` for an elliptical arc |
| `conic` | `points` = `[start, apex, end]`, `rho` | `BTCurveGeometryConic-2284` | `rho 0.5` reaches **half** the apex offset; `<0.5` elliptic, `>0.5` hyperbolic |
| `bezier` | `points` = 4 control points | `BTCurveGeometryControlPointSpline-2197`, `isBezier: true` | peak = **3/4** of the control-point offset; control points sit at `4/3 × wanted thickness` |
| `bspline` | `points`, optional `degree`, `knots` | `BTCurveGeometrySpline-118` | knots generated when omitted |
| `point` | `center` | `BTMSketchPoint-158` | contributes no region |
| `spline` | `points`, optional `closed` | `BTCurveGeometryInterpolatedSpline-116` plus `splinePointCount`, `splinePointParamCount`, `hasHandlesInSketch`, `geometryIsPeriodic` and one `hasInternalHandle` per point | the payload is accepted and stored, but a **closed region has never been confirmed**; use `conic`, `bezier`, `bspline` or `arc` when a region is needed |

Dimensions: a circle takes `DIAMETER` (a `RADIUS` constraint comes back OVERDEFINED); an ellipse
takes `MAJOR_DIAMETER`/`MINOR_DIAMETER`.

## Rectangle variants

Three tools, three payloads. Measured on three sketches in one document (all with two R13.52 fillets):

| Tool | Line entity ids | Extra point | Relations (besides the fillet set) | Anchored to the origin by |
| --- | --- | --- | --- | --- |
| Center point rectangle | `.bottom` `.top` `.left` `.right` | `.middle` | `MIDPOINT` ×2, `HORIZONTAL` ×1, `PARALLEL` ×2, `PERPENDICULAR` ×1 | `COINCIDENT` on `.middle`, `externalSecond: null` |
| Corner rectangle | `.bottom` `.top` `.left` `.right` | — | `HORIZONTAL` ×1, `PARALLEL` ×2, `PERPENDICULAR` ×1 | `COINCIDENT` on a **corner point** (here the fillet's `visualSharp`), `externalSecond: null` |
| Aligned rectangle | `.first` `.second` `.third` `.fourth` | — | `VERTICAL` ×2 (one with `externalSecond: null`), `PARALLEL` ×2, `PERPENDICULAR` ×1, no `HORIZONTAL` | `VERTICAL` on `.first.start`, `externalSecond: null` |

Notes that matter when generating:

- The origin is referenced as an **entity** (`externalSecond: null` in the parameter list), never as
  coordinates. Reuse that form or the profile will not be tied to the sketch origin.
- Only the center-point variant keeps the profile symmetric under a width change; the other two pin a
  corner instead.
- The aligned rectangle's first line is the one held vertical, so rotating the profile means rotating
  the whole constraint set, not just the coordinates.
- `PARALLEL` ×2 + `PERPENDICULAR` ×1 + one orientation constraint is the minimum every variant carries.

## Closing a loop

Entity ids are positional: `e0`, `e1`, …. Endpoints are `eN.start` and `eN.end`.

Coordinates that coincide are **still separate points**. A closed region requires relations:

```json
"constraints": [
  {"type": "coincident", "first": "e0.end",   "second": "e1.start"},
  {"type": "coincident", "first": "e1.end",   "second": "e0.start"}
]
```

Available: `coincident`, `parallel`, `perpendicular`, `horizontal`, `vertical`.

## Loft compatibility

A loft matches edge to edge, so every section must expose the **same number of edges**. Two conics
or two Béziers per section is a good default: two edges, smooth outline, identical structure
everywhere.

## Failure modes

| Symptom | Cause | Fix |
| --- | --- | --- |
| `bodies: 0` after extrude | loop not closed | add `coincident` between consecutive endpoints |
| `sketchSolveStatus: OVERDEFINED` | relations conflict with fixed geometry | drop redundant relations |
| `type: "spline"` accepted, no region | the entity stores correctly (all handle/periodic fields are written) but its endpoints are separate points; closing them with `COINCIDENT` was never shown to make the solver treat it as one region | use `conic`, `bezier`, `bspline` or `arc` when a region is needed |
| dimension rejected on a circle | `RADIUS` instead of `DIAMETER` | use `DIAMETER` |

## Reference run

Ellipse alone: extrude 40 mm → bodies=1, 188 505 mm³ (π·60·25·40).
Two conics + coincident: bodies=1, bbox 160 × 40 × 16 mm, 68 267 mm³.
Two Béziers + coincident, thicknesses 20/12: bodies=1, bbox 160 × 40 × 32 mm, 136 534 mm³.
