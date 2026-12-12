# How a UI sketch fillet is encoded

layer: ref
applies_to: specific: emulating a Sketch fillet (rounded corner) in a payload
tools: none — this is the stored form, read back from a UI-made sketch
requires: nothing
depends_on: —

Read back from a rectangle with two filleted corners made in the Onshape UI. A fillet is **not** an
arc replacing a corner: the corner keeps a point, the lines are trimmed, and the arc arrives with six
relations and a radius dimension.

## Entities produced per filleted corner

| Entity id | Geometry | Purpose |
| --- | --- | --- |
| `<fid>.0.visualSharp` | `BTMSketchPoint` | the **original corner**, kept so the fillet can be re-edited |
| `<fid>.0.filletArc` | `BTCurveGeometryCircle` (radius, xCenter, yCenter, clockwise) | the visible arc |
| the two adjacent lines | `BTCurveGeometryLine`, recomputed | trimmed back to the tangency points |

`<fid>` is a generated base id; `.0` is the fillet index when several were applied in one gesture.

## Constraints per filleted corner

All of them carry `sketchToolType: "FILLET"`.

| constraintType | References | Meaning |
| --- | --- | --- |
| `COINCIDENT` | `visualSharp` ↔ line A | corner stays attached to the first line |
| `COINCIDENT` | `visualSharp` ↔ line B | … and to the second |
| `COINCIDENT` | `filletArc.start` ↔ line A endpoint | arc starts on the trimmed line |
| `COINCIDENT` | `filletArc.end` ↔ line B endpoint | arc ends on the other trimmed line |
| `TANGENT` | line A ↔ `filletArc` | tangency, which is what makes the fillet follow edits |
| `TANGENT` | line B ↔ `filletArc` | |
| `RADIUS` | one arc only, parameters `length` (expression), `radiusDisplay: "RADIAL"` | driving radius; the other corners follow via `EQUAL` |
| `EQUAL` | arc ↔ arc, same radius only | keeps identical fillets identical |

A **radius is written once per unique value**: two corners filleted R13.52 in one gesture produce
one `RADIUS` on the first arc and `EQUAL` between the two arcs. Two corners with different radii
produce two `RADIUS` constraints and no `EQUAL`.

## Consequences

- Handing the sketch a bare arc with coincident endpoints reproduces the **look**, not the behaviour:
  no `TANGENT`, no `RADIUS`, no `visualSharp`, so editing a side length leaves the arc behind.
- `RADIUS` is correct on an **arc**; a full circle needs `DIAMETER` (`ref-sketch-entity-payloads.md`).
- The rectangle's own trim is written into the line geometry (`pntX/pntY/dirX/dirY` recomputed), so a
  generator must trim the lines itself rather than only inserting the arc.

## Failure modes

| Symptom | Cause | Fix |
| --- | --- | --- |
| fillet disappears when a side is re-dimensioned | arc placed without `TANGENT` | add both tangency relations |
| radius cannot be edited in the UI | no `RADIUS` constraint on the arc | add `RADIUS` with `length` as an expression |
| corner drifts after an edit | missing `visualSharp` + its two `COINCIDENT` relations | recreate the pair as the UI does |
| lines overlap the arc | lines not trimmed to the tangency points | recompute line endpoints from the arc's start/end |

## Reference run

UI rectangle 73.1 × 49.0 mm, two corners filleted R13.52, read back with one `GET /features`:
9 entities (4 lines, `middle` point, 2 × `visualSharp`, 2 × `filletArc`), 23 constraints:
`COINCIDENT` ×11 (8 of them `sketchToolType: FILLET`, one tying `middle` to the origin),
`TANGENT` ×4, `MIDPOINT` ×2, `PARALLEL` ×2, `RADIUS` ×1, `EQUAL` ×1, `HORIZONTAL` ×1,
`PERPENDICULAR` ×1.
