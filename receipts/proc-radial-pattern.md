# Repeat a body by rotation around an axis

layer: proc
applies_to: generic
tools: onshape_create_sketch, onshape_circular_pattern, onshape_boolean_union, onshape_measure
requires: the source body exists; the rotation axis is expressible as a straight construction line
depends_on: —

## When to use / not use

- Use when copies are related by rotation (blades, spokes, bosses) and handedness must survive.
- Not `mirror` for these: reflection flips the pitch handedness, and `mirror` errors out on bodies
  straddling the plane.

## Procedure

1. Build one copy only.
2. Create the axis as construction geometry on a plane that contains it:
   ```json
   {"plane": "Right",
    "entities": [{"type": "line", "start": [0, -200], "end": [0, 200], "construction": true}]}
   ```
   On `Right`, sketch coordinates are (Y, Z), so this line is the Z axis.
3. `onshape_circular_pattern`:
   ```json
   {"doc": "<did>", "ws": "<ws>", "elem": "<eid>", "type": "PART",
    "entities": "query = qCreatedBy(makeId(\"<source fid>\"), EntityType.BODY);",
    "axis": "query = qCreatedBy(makeId(\"<axis sketch fid>\"), EntityType.EDGE);",
    "count": 2, "angle": 360, "equal_spacing": true, "validate": false}
   ```
4. `onshape_boolean_union` to merge the copies.
5. `onshape_measure`.

## Parameters

| Name | Typical | Effect | Failure if wrong |
| --- | --- | --- | --- |
| `type` | `PART` | patterns bodies | a feature pattern leaves separate bodies |
| `count` | 2–6 | instance count | |
| `angle` + `equal_spacing` | 360 / true | even distribution | overlapping or uneven copies |
| axis query | hub axis | rotation centre | copies land off-axis |

## Verify

Before the union `bodies == count`; after it `bodies == 1` and the bbox is the full envelope
(twice the arm length along the arm axis).

## Failure modes

| Symptom | Cause | Fix |
| --- | --- | --- |
| body count unchanged | `type` not `PART`, or query matched nothing | `EntityType.BODY` + source feature id |
| copies rotated oddly | axis not on the intended axis | construction line on a plane containing the axis |
| union leaves 2 bodies | copy touches the hub only along a curve | move the source deeper, pattern again |

## Reference run

Half propeller (hub + one blade) → pattern 2× → union: bodies=1, bbox 2000 × 260 × 100 mm, 12.41 L.
