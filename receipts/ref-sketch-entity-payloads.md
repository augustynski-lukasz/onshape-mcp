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
| `spline` | `points`, optional `closed` | `BTCurveGeometryInterpolatedSpline-116` | **does not form a region** — see Failure modes |

Dimensions: a circle takes `DIAMETER` (a `RADIUS` constraint comes back OVERDEFINED); an ellipse
takes `MAJOR_DIAMETER`/`MINOR_DIAMETER`.

## Rectangle variants

Two tools, two different payloads — do not treat them as the same:

| Tool | Entities | Relations it carries |
| --- | --- | --- |
| corner-to-corner rectangle | 4 lines `<base>.bottom/.top/.left/.right` | horizontal/vertical, perpendicular, parallel, coincident corners; dimensions are width and height |
| **center point rectangle** | the same 4 lines **plus `<base>.middle`** (a `BTMSketchPoint`) | the above **plus** `MIDPOINT` (middle ↔ each pair of opposite edge midpoints) **plus** `COINCIDENT` tying `middle` to the sketch origin |

The center-point variant is the one that stays symmetric when edited: the origin coincidence pins the
centre, and the two `MIDPOINT` relations keep the point between the edges. A corner-to-corner
rectangle has neither, so resizing it moves one side only.

Emitting it by hand: place `<base>.middle` at the intended centre, add
`{"type": "coincident", "first": "<base>.middle", "second": "<origin>"}` (the origin is referenced as
an entity, not by coordinates) and the two `MIDPOINT` relations; otherwise write the four lines
directly and accept that the rectangle is not tied to the origin.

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
| `type: "spline"` accepted, no region | interpolated splines need UI-computed handle/derivative values, which no public payload exposes | use `conic`, `bezier`, `bspline` or `arc` |
| dimension rejected on a circle | `RADIUS` instead of `DIAMETER` | use `DIAMETER` |

## Reference run

Ellipse alone: extrude 40 mm → bodies=1, 188 505 mm³ (π·60·25·40).
Two conics + coincident: bodies=1, bbox 160 × 40 × 16 mm, 68 267 mm³.
Two Béziers + coincident, thicknesses 20/12: bodies=1, bbox 160 × 40 × 32 mm, 136 534 mm³.
