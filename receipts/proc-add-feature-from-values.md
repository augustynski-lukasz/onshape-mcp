# Add any native feature by plain parameter values

layer: proc
applies_to: generic
tools: onshape_add_spec_feature, onshape_describe_feature, onshape_list_feature_types, onshape_get_body_details, onshape_measure
requires: a Part Studio, and the ids of the entities the feature acts on
depends_on: ref-native-feature-specs

## When to use / not to use

- Use when: the feature has no dedicated tool — `moveFace`, `splitPart`, `wrap`, `rib`, `deleteFace`,
  `fill`, `ruledSurface`, `replaceFace`, `offsetSurface`, `queryVariable`, …
- Use when: you want one call without hand-building BTMParameter objects.
- Do not use when: the feature takes an **array** parameter (`loft.sheetProfilesArray`,
  `boundarySurface.uProfilesArray`, pattern instances) — the spec does not describe the item shape, so
  those still need `onshape_add_feature` with a payload copied from a working feature.

## Procedure

1. `onshape_describe_feature` — `{doc, ws, elem, feature: "moveFace"}`. Read the parameter ids, their
   types and the `enumName`.
2. Collect the entity ids the feature needs: `onshape_get_body_details` returns faces and edges with
   short ids (`JHG`, `JKF`) plus a `box`, so the intended face is identifiable by its coordinates.
3. `onshape_add_spec_feature` with plain values:
   ```json
   {"doc": "<did>", "ws": "<ws>", "elem": "<eid>",
    "feature_type": "moveFace", "name": "offset cap",
    "values": {"moveFaceType": "offset", "offsetDistance": 10,
               "moveFaces": ["JHG"], "reFillet": false}}
   ```
   Conversions the server performs from the spec:
   - enum → matched case-insensitively against the spec options, written with the stored `enumName`,
   - bool → flag,
   - quantity → a number becomes `<n> <ONSHAPE_LENGTH_UNIT>` (or degrees when the id looks angular),
     a string is written verbatim as an expression,
   - query → an array of ids becomes `BTMParameterQueryList` over `BTMIndividualQuery`, or pass
     `{query: "<FeatureScript>"}`.
4. `onshape_measure` to confirm the geometry actually changed.

## Parameters

| Name | Typical | Effect | Failure if wrong |
| --- | --- | --- | --- |
| `feature_type` | `"moveFace"` | which spec is used to convert the values | unknown type returns the first known ones |
| `values` | `{offsetDistance: 10}` | written in the order given | an id that is not in the spec aborts before the API call |
| enum text | `"offset"` | case-insensitive match to an option | a value outside the options lists them in the error |
| quantity string | `"#thickness"` | written verbatim, so variables work | an expression Onshape cannot evaluate leaves the feature in ERROR |

## Verify

1. the call returns `creationApplied: true` and `featureState.featureStatus == "OK"`.
2. `onshape_measure` → the intended dimension changed and the body count matches expectation.
3. `onshape_get_features` → the feature is in the list with the requested type.

## Failure modes

| Symptom | Cause | Fix |
| --- | --- | --- |
| `Not a parameter of <type>: x` | typo, or the parameter belongs to another feature | re-read `onshape_describe_feature` |
| `"…" is not a value of <id>. Options: …` | enum text outside the spec list | pick one of the listed options |
| `… is an array parameter` | array parameter passed through this tool | use `onshape_add_feature` with a real payload |
| `The request body does not have a feature attribute` | a bare parameter list was posted instead of an envelope | this tool wraps it for you — do not post the raw list yourself |
| feature created but geometry unchanged | ids pointed at the wrong face/edge | compare `box` coordinates from `onshape_get_body_details` |

## Reference run

Cylinder Ø40 × 100 mm (volume 125 664 mm³) with the cap face `JHG`:

```json
{"feature_type": "moveFace", "name": "offset cap",
 "values": {"moveFaceType": "offset", "offsetDistance": 10, "moveFaces": ["JHG"], "reFillet": false}}
```

Result: `featureStatus: "OK"`, bbox 40 × **110** × 40 mm, volume **138 230 mm³** (= π·20²·110), one
body. A bare parameter list posted without the `BTFeatureDefinitionCall-1406` envelope fails with
`The request body does not have a feature attribute`; this tool supplies the envelope.
