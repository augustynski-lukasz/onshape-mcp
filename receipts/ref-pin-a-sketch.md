# Pin a sketch so a solve cannot move or mirror it

layer: ref
applies_to: generic
tools: onshape_sketch_rectangle, onshape_get_features, onshape_update_feature, onshape_get_sketch_info, onshape_measure
requires: a sketch feature id and its `featureType`, plus a Part Studio to test in
depends_on: ref-sketch-fillet-encoding

## When to use / not to use

- Use when: a sketch is edited later (a radius, a length, a relation) and the solved profile
  **moves**, or a filleted corner **reappears at the opposite corner**. Both are the same defect —
  degrees of freedom the sketch never gave up.
- Use when: a generated sketch reports `UNDERDEFINED` and later edits must not shift it.
- Do not use when: the sketch is throwaway geometry that is never edited.

## Why it happens

Sketch coordinates are a **starting guess, not a constraint**. Only dimensions and relations
constrain, so:

- width and height dimensions fix the *size* and leave two translation degrees of freedom,
- four lines can satisfy the same four dimensions in a **mirrored** configuration, so a rectangle
  that loses its position can flip and carry its fillets to the opposite corners.

Neither symptom is visible in the UI before an edit: the sketch simply sits where it was drawn
until the next solve picks another valid configuration.

## Procedure

### A. Anchor one point to the origin (cheapest, matches the UI's corner tool)

1. `onshape_sketch_rectangle` — pass `anchor: "corner"`:
   ```json
   {"doc": "<did>", "ws": "<ws>", "elem": "<eid>", "plane": "Front",
    "corner1": [-36.55, -24.5], "corner2": [36.55, 24.5], "anchor": "corner"}
   ```
   The builder emits one `COINCIDENT` whose `localFirst` is a sketch point and whose
   `externalSecond` is the origin query:
   ```json
   {"btType": "BTMParameterQueryList-148", "parameterId": "externalSecond",
    "queries": [{"btType": "BTMIndividualQuery-138", "deterministicIds": ["IB"]}]}
   ```
   Expect: `sketchSolveStatus == "WELL_DEFINED"` and exactly one constraint carrying `externalSecond`.
2. Fillets can now be applied on top — by this builder or by hand in the UI — and radius edits
   keep the profile in place.

### B. Dimension every side from the origin (pins position *and* handedness)

Use when the sketch must be fully dimensioned without anchoring a corner, or when a mirror flip
has already been observed.

1. Start from an undimensioned or size-only sketch (`UNDERDEFINED` is expected here).
2. Append one `DISTANCE` per axis to the feature definition and `onshape_update_feature` it:
   ```json
   [{"btType": "BTMSketchConstraint-2", "constraintType": "DISTANCE", "entityId": "x.origin.bottom",
     "parameters": [
       {"btType": "BTMParameterString-149", "value": "rect.0", "parameterId": "localFirst"},
       {"btType": "BTMParameterEnum-145", "enumName": "DimensionDirection", "value": "MINIMUM",
        "parameterId": "direction"},
       {"btType": "BTMParameterQuantity-147", "expression": "-24.5 mm", "parameterId": "length",
        "isInteger": false},
       {"btType": "BTMParameterQueryList-148", "parameterId": "externalSecond",
        "queries": [{"btType": "BTMIndividualQuery-138", "deterministicIds": ["IB"]}]},
       {"btType": "BTMParameterQuantity-147", "expression": "0", "parameterId": "labelRatio",
        "isInteger": false},
       {"btType": "BTMParameterQuantity-147", "expression": "0", "parameterId": "labelDistance",
        "isInteger": false}]}]
   ```
   One dimension per axis per side that must stay put: two in x and two in y remove translation,
   and because each is signed the mirrored configuration no longer satisfies them.
3. Expect `sketchSolveStatus == "WELL_DEFINED"` and the profile at the intended coordinates.

## Parameters

| Name | Typical | Effect | Failure if wrong |
| --- | --- | --- | --- |
| `anchor` | `"corner"` / `"center"` | adds the origin tie (corner) or a middle point (centre) | `"center"` adds `.middle` + `MIDPOINT`, which conflicts with size dimensions (`OVERDEFINED`) and blocks fillet radius edits |
| distance `expression` | `"-24.5 mm"` | signed position of the side relative to the origin | unsigned values leave the mirrored solution available |
| `deterministicIds` | `["IB"]` | the origin entity inside the sketch plane | any other id fails with a query error |

## Verify

1. `onshape_get_sketch_info` → `sketchSolveStatus == "WELL_DEFINED"`.
2. `onshape_get_features` → the sketch carries the expected number of `COINCIDENT`/`DISTANCE`
   constraints and exactly the intended count of `externalSecond` parameters.
3. `onshape_extrude` + `onshape_measure` → `bbox` equals the nominal size **and** `bbox.min` matches
   the intended position; a shifted `bbox.min` with an unchanged size is the translation defect, a
   changed volume with an unchanged bbox is the mirror defect.

## Failure modes

| Symptom | Cause | Fix |
| --- | --- | --- |
| profile jumps sideways after a radius change | no position constraint: size dimensions only | technique A or B |
| fillet reappears at the opposite corner, `bbox` unchanged, volume differs | mirrored configuration is still a valid solution | technique B (signed dimensions per axis) |
| `OVERDEFINED` after adding dimensions | centre anchor already fixes position via `.middle` + `MIDPOINT` | drop the centre anchor or drop the size dimensions |
| `400` on the update | origin passed as `null`, as coordinates, or with a made-up id | send the `BTMParameterQueryList` with `deterministicIds: ["IB"]` |

## Reference run

- A: `onshape_sketch_rectangle` with `anchor: "corner"`, 73.1 × 49 mm → `WELL_DEFINED`, 11
  constraints, 1 origin tie. Fillets applied afterwards in the UI: every radius change accepted and
  the profile did not move (checked by the user in Onshape).
- B: plain 73.1 × 49 rectangle → `UNDERDEFINED`; two origin distances (`-24.5 mm` on `rect.0`,
  `-36.55 mm` on `rect.1`) → `WELL_DEFINED`; extruded 10 mm → bbox 73.1 × 49 mm, `bbox.min`
  `[-36.55, -10, -24.5]`, volume 35 819 mm³.
- Mirror defect, measured on a filleted rectangle dimensioned point-to-point only: solved
  `WELL_DEFINED` at 73.1 × 49 mm and 70 699 mm³; one radius changed 6 → 10 mm and the `visualSharp`
  read back at (67.1, 49) — the opposite corner — with the bbox still 73.1 × 49 mm.
