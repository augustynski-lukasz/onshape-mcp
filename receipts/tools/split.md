# split — cut a body with a plane or a surface

layer: tool
applies_to: generic
spec: ../specs/splitPart.md
verified: yes — one body → 2 bodies, volume 200 000 mm³ unchanged
tools: onshape_split
requires: target body ids and a tool feature (plane or surface)

## When to use / not use

- Use when: one body must become two — for a mould half, a lid, or to delete half of a construction.
- Use cases:
  - Split a housing into body and lid at a parting plane
  - Cut a moulding into two halves for the mould
  - Remove the far half of a tool body after a boolean
  - Section a part for a drawing or an FEA study
  - Split a swept ring so a spring end can be finished
- Do not use when: the goal is a pocket (extrude REMOVE), or the split is along a sketch (trim the
  sketch instead).

## Minimal call

```json
{"doc": "<did>", "ws": "<ws>", "elem": "<eid>", "name": "split",
 "targets": ["<bodyId>"], "tool_feature": "<planeFeatureId>", "keep_both_sides": true}
```

## What matters

| Parameter | Typical | Effect | Wrong value |
| --- | --- | --- | --- |
| `tool_feature` | a plane or surface feature | the cutting geometry | a bare plane id (no feature) is not accepted |
| `keep_both_sides` | true | both halves survive as separate bodies | false leaves only one side — useful for cleanup |
| `split_type` | part | `face` splits faces, not the body | face on a solid leaves one body |
| `targets` | the body ids | what gets split | splitting a body that the plane does not cross yields one body |

## Verify

Bodies double (1 → 2), **volume unchanged** (200 000 mm³ measured on both halves). A volume change
means material was lost — usually the tool was a surface that trimmed instead of splitting.

## Failure modes

| Symptom | Cause | Fix |
| --- | --- | --- |
| still one body | the plane does not cross the body | move the plane |
| volume dropped | `keep_both_sides: false` | true, or delete the unwanted half afterwards |
| `does not match its feature spec` | a plane id passed instead of the plane feature | pass the feature id that made the plane |

## Related

- `../specs/splitPart.md`
- `../proc-split-bodies.md`
- `delete-bodies.md`
