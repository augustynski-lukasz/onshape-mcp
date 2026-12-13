# Sketch tools: what this server covers

layer: ref
applies_to: generic
tools: onshape_sketch_rectangle, onshape_sketch_circle, onshape_sketch_line, onshape_sketch_slot,
  onshape_sketch_polygon, onshape_sketch_chamfer, onshape_create_sketch
depends_on: ref-shape-encodings

Coverage of the Onshape sketch toolbar, so the gap is visible instead of being rediscovered.

## Covered

| UI tool | How |
| --- | --- |
| Line | `onshape_sketch_line`, or `entities: [{type: "line"}]` |
| Rectangle (corner) | `onshape_sketch_rectangle` with `anchor: "corner"` |
| Rectangle (centre) | the same tool with `anchor: "center"` — dimensions grow both sides symmetrically |
| Rectangle with fillets | `fillets: [{corner, radius}]` on the rectangle tool |
| Circle (centre point) | `onshape_sketch_circle`, `mode: "center"` |
| Circle (3 point) | `onshape_sketch_circle`, `mode: "three_point"` — the points are discarded, the circumcircle is kept |
| Arc (centre point) | `entities: [{type: "arc", center, radius, start_angle, end_angle}]` |
| Arc (3 point) | `entities: [{type: "arc3", start, middle, end}]` |
| Ellipse, elliptical arc | `entities: [{type: "ellipse", ...}]` |
| Conic | `entities: [{type: "conic", points, rho}]` |
| Spline: interpolated, bezier, bspline | `entities: [{type: "spline" | "bezier" | "bspline"}]` |
| Slot (straight) | `onshape_sketch_slot` — two lines plus two tangent semicircles |
| Polygon | `onshape_sketch_polygon` — n equal lines |
| Chamfered rectangle | `onshape_sketch_chamfer` |
| Point | `entities: [{type: "point"}]` |
| Construction geometry | `construction: true` on any entity |
| Dimensions | the rectangle/circle builders add driving dimensions |
| Constraints | coincident, parallel, perpendicular, horizontal, vertical, tangent, pierce |

## Not covered

| UI tool | Why it is missing | Workaround today |
| --- | --- | --- |
| Arc (tangent) | needs a tangent direction from an existing curve; not implemented | two-point + `TANGENT` constraint, or `arc3` |
| Text | a separate sketch entity type (`BTMSketchText`) whose encoding has not been read from a document | none — extrude a sketch of lines instead |
| Offset | offsetting a spline is real geometry; offsetting lines/arcs is analytic but not implemented | scale the sketch, or draw the second profile |
| Mirror (in sketch) | the UI writes mirrored entities into the same sketch | mirror the feature (`../tools/mirror.md`) |
| Pattern (in sketch) | same | pattern the feature or the body (`../tools/pattern.md`) |
| Trim / Extend | rarely needed when the sketch is generated, not drawn | construct the trimmed geometry directly |
| Use / Project | `projectCurves` parameters are documented (`ref-3d-curves-and-planes.md`) but no tool exists | `onshape_intersection_curve` for surface intersections |
| Constraints: midpoint, equal, concentric, symmetric | not exposed as tool arguments | equal/tangent relations are written by the builders themselves |

## Why slots and polygons need no new entity type

Neither is a distinct entity in the payload. A slot is two `BTMSketchCurveSegment` lines plus two
`BTMSketchCurveSegment` arcs with `TANGENT` relations and one `EQUAL` between the arcs; a polygon is
`n` lines with `EQUAL` relations. The UI tools exist for speed, not for encoding — which is why these
were cheap to add and why the failure mode is geometric (a bad arc pairing) rather than a rejected
payload.

## Related

- `../tools/sketch-slot.md`, `../tools/sketch-polygon.md`, `../tools/sketch-chamfer.md`
- `ref-shape-encodings.md` — the entity payloads themselves
