# Pattern a body around an axis instead of mirroring it

applies_to: generic
tools: onshape_create_sketch, onshape_circular_pattern, onshape_boolean_union, onshape_measure
requires: the source body already exists (a loft, an extrude); the axis is a straight edge in a sketch

## When to use / not use

- Use when N copies are related by rotation (blades, spokes, bolt bosses) and handedness must be
  preserved.
- Do not use `mirror` for these: a mirrored blade becomes the opposite-hand pitch, and `mirror`
  fails outright (`ERROR`) when the body straddles the mirror plane.

## Procedure

1. Build **one** copy (half the part, one blade, one spoke).
2. Create the axis as construction geometry on a plane that contains it:
   ```json
   {"plane": "Right",
    "entities": [{"type": "line", "start": [0, -200], "end": [0, 200], "construction": true}]}
   ```
   On `Right`, sketch coordinates map to (Y, Z), so this line is the Z axis.
3. `onshape_circular_pattern`:
   ```json
   {"doc": "<did>", "ws": "<ws>", "elem": "<eid>", "type": "PART",
    "entities": "query = qCreatedBy(makeId(\"<source featureId>\"), EntityType.BODY);",
    "axis": "query = qCreatedBy(makeId(\"<axis sketch featureId>\"), EntityType.EDGE);",
    "count": 2, "angle": 360, "equal_spacing": true, "validate": false}
   ```
4. `onshape_boolean_union` to merge the copies into one solid.
5. `onshape_measure` → a single body whose bbox equals the full envelope.

## Parameters

| Name | Typical | Effect | Failure if wrong |
| --- | --- | --- | --- |
| `type` | `PART` | patterns bodies, not features | a feature-pattern leaves separate bodies |
| `count` | 2–6 | number of instances | |
| `angle`, `equal_spacing` | 360, true | even distribution around the axis | uneven or overlapping copies |
| axis | Z of the hub | rotation centre | copies land off-axis |

## Verify

`onshape_measure` after the pattern should show `bodies == count` (before the union); after the
union `bodies == 1`, and the bbox should be the full envelope, e.g. `2 × arm length` along the axis
of the arm.

## Failure modes

| Symptom | Cause | Fix |
| --- | --- | --- |
| `bodies` unchanged after the pattern | `type` was not `PART` or the query matched nothing | use `EntityType.BODY` with the source feature id |
| pattern lands rotated oddly | axis line is not on the intended axis | put the construction line on a plane containing the rotation axis |
| union leaves `bodies: 2` | copy and hub touch only along a curve | move the source deeper into the hub, then pattern again |
| wrong handedness after `mirror` | reflection instead of rotation | replace `mirror` with this receipt |

## Reference run

Half propeller (hub + one blade) → pattern 2× about Z → union: bodies=1,
bbox 2000 × 260 × 100 mm, volume 12.41 L.
