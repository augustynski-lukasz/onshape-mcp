# Ribbed bracket — with a working fallback for `rib`

layer: app
applies_to: generic
tools: onshape_sketch_rectangle, onshape_extrude, onshape_boolean_union, onshape_fillet, onshape_hole, onshape_mirror, onshape_measure
requires: nothing beyond a Part Studio
depends_on: app-enclosure-shell-and-fillet

## Status

Procedure only — **not measured**. The `rib` feature itself is still a silent no-op through this
server (volume unchanged in every attempt, see `ref-selection-queries.md`), so this recipe models the
rib with primitives that *are* verified: a thin extrusion plus a boolean union.

## When to use / not to use

- Use when: an L-bracket or a plate needs stiffening ribs.
- Use when: `rib` refuses to act — the fallback below needs only extrude and union.
- Do not use when: the rib must blend into a curved wall (that needs `rib`; a plate will leave a hard
  edge).

## Procedure (fallback route)

1. Base plate: `onshape_sketch_rectangle` + `onshape_extrude` — e.g. 100 × 60 × 6.
2. Upright wall: another rectangle on a plane normal to the plate, extruded 6 mm, overlapping the
   plate by at least the wall thickness so the union has material to merge.
3. Rib: a **triangle** profile on the plane that cuts both, extruded to the wall thickness
   (6 mm). Model it with three sketch lines and `COINCIDENT` relations, or as a rectangle trimmed by
   the union.
4. `onshape_boolean_union` the three bodies — this is what turns three overlapping bodies into one.
5. `onshape_fillet` the rib's free edge (R3) and the outer corners (R5).
6. `onshape_hole` for the mounting holes; `onshape_mirror` if the bracket is symmetric.
7. `onshape_measure` — one body, volume ≈ plate + wall + rib − overlaps.

## Parameters

| Name | Typical | Effect | Failure if wrong |
| --- | --- | --- | --- |
| rib thickness | 6 mm | how much material the rib adds | thinner than the wall looks wrong; much thicker stops being a rib |
| overlap | ≥ wall thickness | lets the union merge | bodies that only touch stay separate (`bodies: 3`) |
| fillet radius | 3–5 mm | stress relief | radius larger than the rib thickness breaks the edge |
| mirror plane | the symmetry plane | duplicates the rib | mirroring a *body* needs the plane inside the part |

## Verify

1. After the union: `onshape_measure` → **1 body**, volume strictly greater than plate + wall.
2. Each rib adds ≈ `½ · base · height · thickness`.
3. Bbox unchanged by the union in the directions the rib does not reach.

## Failure modes

| Symptom | Cause | Fix |
| --- | --- | --- |
| 3 bodies after the union | the rib only touches the wall, no overlap | push the rib profile into the wall by 1–2 mm |
| union ERROR | bodies do not intersect at all | extend one into the other |
| rib reads as a separate plate | thickness equal to the wall, no taper | taper the triangle, or use `rib` once it is fixed |
| fillet fails on the rib root | root angle already convex | fillet the free edge only |

## Reference run

None yet — this recipe needs one measured build. The primitives it uses are verified individually:
extrude (`app-enclosure-shell-and-fillet.md`, 384 000 mm³), union and fillet (same receipt), split
(`proc-split-bodies.md`).
