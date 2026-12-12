# Split bodies with a construction plane

layer: proc
applies_to: generic
tools: onshape_split, onshape_get_body_details, onshape_offset_plane, onshape_measure
requires: at least one solid body in the Part Studio
depends_on: ref-feature-payload-skeletons

## When to use / not to use

- Use when: a body has to become two parts along a plane (mould halves, halves for pattern, sectioning
  a complex body for inspection).
- Do not use when: the cut should remove material — that is an extrude with `op=REMOVE`, or
  `splitPart` with `keepBothSides: false`.

## Procedure

1. `onshape_get_body_details` → read the body's `id`. It is the short id the UI itself writes
   (`JHD`), and it is what `targets` wants.
2. Create or pick the plane: `onshape_offset_plane` (`base_plane`, `offset`) and keep its
   **feature id**.
3. `onshape_split`:
   ```json
   {"doc": "<did>", "ws": "<ws>", "elem": "<eid>", "targets": ["JHD"],
    "tool_feature": "<planeFeatureId>", "name": "half"}
   ```
4. `onshape_measure` → body count doubles, total volume unchanged.

## Parameters

| Name | Typical | Effect | Failure if wrong |
| --- | --- | --- | --- |
| `targets` | `["JHD"]` | bodies to split | a body id from another Part Studio splits nothing |
| `tool_feature` | `"Fabc_1"` | the plane, referenced through `qCreatedBy` | a bare plane id is accepted and **silently ignored** |
| `keep_tools` | false | keep the tool body | leaving it true adds a stray body |
| `keep_both_sides` | true | keep both halves | false deletes one half |
| `split_type` | `part` | split parts or faces | `SplitType` is the stored enum name — `SplitPartType` fails the spec check |

## Verify

1. the call returns `creationApplied: true`.
2. `onshape_measure` → `bodies` doubled, `volume` unchanged (both halves kept).
3. `onshape_get_body_details` → two bodies with distinct ids.

## Failure modes

| Symptom | Cause | Fix |
| --- | --- | --- |
| `Parameter splitType … does not match its feature spec` | wrong enum name | use `SplitType` |
| call OK, still one body | tool given as a bare plane id | pass the plane's **feature** id |
| bodies doubled but total volume dropped | `keepBothSides` false | set it true |
| features endpoint errors afterwards | a failed split left the feature list unhappy | rebuild in a fresh Part Studio rather than retrying in place |

## Reference run

Box 100 × 50 × 40 mm, volume 200 000 mm³, body `JHD`, construction plane `Right` offset 0 →
`onshape_split` → **2 bodies**, total volume **200 000 mm³** (halves of 100 000 each), `featureStatus`
OK. The same call with the plane's bare id left one body.
