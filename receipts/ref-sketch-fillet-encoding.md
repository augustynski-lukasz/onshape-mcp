# How a UI sketch fillet is encoded

layer: ref
applies_to: specific: emulating a Sketch fillet (rounded corner) in a payload
tools: none — this is the stored form, read back from a UI-made sketch
requires: nothing
depends_on: ref-pin-a-sketch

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

## What the metadata is *not* for

Checked in the UI on the very sketches this payload was read from: once a sketch is closed and
reopened, the Fillet tool cannot be re-applied to that corner. The sketch is not feature history —
the trim and the arc are baked. The only editable handle is the **`RADIUS` dimension** on the arc;
the `visualSharp` point keeps the square corner as a solvable reference (and a snapping point), it
does not open a dialog, and `sketchToolType: "FILLET"` is a provenance marker rather than UI state.

Practical consequence: emulating a fillet means reproducing **trimmed lines + tangency + a radius
dimension**, not restoring a tool session. Anything beyond that is cosmetic bookkeeping.

## Consequences

- Handing the sketch a bare arc with coincident endpoints reproduces the **look**, not the behaviour:
  no `TANGENT`, no `RADIUS`, no `visualSharp`, so editing a side length leaves the arc behind.
- `RADIUS` is correct on an **arc**; a full circle needs `DIAMETER` (`ref-sketch-entity-payloads.md`).
- The rectangle's own trim is written into the line geometry (`pntX/pntY/dirX/dirY` recomputed), so a
  generator must trim the lines itself rather than only inserting the arc.

## Building one from a generator (measured)

The combination that comes out `WELL_DEFINED` with exact geometry:

- trimmed lines, one `visualSharp` point and one arc per filleted corner;
- `HORIZONTAL` on one side, `PERPENDICULAR` between two adjacent sides, `PARALLEL` ×2 —
  adding an explicit `VERTICAL` as well is redundant with those and returns `OVERDEFINED`;
- per filleted corner: 4 `COINCIDENT` + 2 `TANGENT`, plus one `RADIUS` (and `EQUAL` for repeats);
- **no size dimensions on a filleted rectangle generated from coordinates** by default. `DISTANCE` between
  opposite sides is written by the UI together with two `DimensionHalfSpace` enums which are
  relative to each line's own direction; reproducing it from a generator distorted the profile
  (measured: a 73.1 × 49 rectangle solved to 73.1 × 76.04 with a bulging outline). Leave the sketch
  `UNDERDEFINED` — geometry from coordinates, one `RADIUS` per corner — and let the user add size
  dimensions in the UI, which writes the half-spaces correctly;
- when size dimensions are wanted, the UI's own pattern is a `DISTANCE` between two **corner
  points** — a fillet's `visualSharp`, or the line endpoint where a corner is sharp — because the
  sharp point sits exactly on the nominal corner, so the distance equals the full side. Measured:
  such a sketch solves `WELL_DEFINED` at 73.1 × 49 exactly, but a later radius change lets the
  solver mirror the loop (the fillet reappeared at the opposite corner, coordinates read back), so
  the point dimensions alone do not pin which side each line occupies;
- if the rectangle must also be fully dimensioned, **pin it first** (`ref-pin-a-sketch`, technique B):
  signed distances from the origin remove both the translation and the mirrored solution, which a
  point-to-point dimension leaves open;
- **one `RADIUS` per filleted corner.** The UI writes `EQUAL` when radii are equal; keep the separate
  dimensions so either radius can be changed on its own;
- **no `.middle` point and no `MIDPOINT`** on a filleted rectangle. That is the difference between a
  sketch whose dimensions all move and one that refuses: the UI's corner rectangle carries none, and
  a centre-anchored variant with them would not accept a single-radius edit (measured);
- with no fillets a centre anchor (`.middle` + one `MIDPOINT` + origin tie) is fine and gives
  `WELL_DEFINED`; with fillets, default to the corner anchor instead.

## Failure modes

| Symptom | Cause | Fix |
| --- | --- | --- |
| fillet disappears when a side is re-dimensioned | arc placed without `TANGENT` | add both tangency relations |
| radius cannot be edited in the UI | no `RADIUS` constraint on the arc | add `RADIUS` with `length` as an expression |
| corner drifts after an edit | missing `visualSharp` + its two `COINCIDENT` relations | recreate the pair as the UI does |
| lines overlap the arc | lines not trimmed to the tangency points | recompute line endpoints from the arc's start/end |
| `OVERDEFINED` with correct geometry | explicit `VERTICAL`, a second `MIDPOINT`, or a dimension on a trimmed side | keep one orientation anchor per axis and dimension trimmed lengths |
| geometry collapses after adding an origin tie | no size dimension at all | add the `DISTANCE` dimensions |
| one radius edits, the other is rejected | `EQUAL` between the arcs | one `RADIUS` per fillet |
| profile jumps, or a fillet reappears at the opposite corner, after a radius change | the sketch never gave up its position (or its handedness) | `ref-pin-a-sketch`: anchor a corner to the origin, or add signed distances from it |
| outline bulges / height grows after adding size dimensions | `DISTANCE` written without the UI's half-space enums, which are relative to each line's direction | drop the size dimensions and let the UI add them, or reverse the line directions to match the UI |

## Reference run

UI rectangle 73.1 × 49.0 mm, two corners filleted R13.52, read back with one `GET /features`:
9 entities (4 lines, `middle` point, 2 × `visualSharp`, 2 × `filletArc`), 23 constraints:
`COINCIDENT` ×11 (8 of them `sketchToolType: FILLET`, one tying `middle` to the origin),
`TANGENT` ×4, `MIDPOINT` ×2, `PARALLEL` ×2, `RADIUS` ×1, `EQUAL` ×1, `HORIZONTAL` ×1,
`PERPENDICULAR` ×1.
