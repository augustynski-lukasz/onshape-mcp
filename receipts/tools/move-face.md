# move face — offset, rotate or translate a face

layer: tool
applies_to: generic
spec: ../specs/moveFace.md
verified: yes — Ø40 cap offset by 10 mm: 125 664 → 138 230 mm³, bbox 40 × 110 × 40 (`../proc-add-feature-from-values.md`)
tools: onshape_add_spec_feature (feature_type: moveFace)
requires: the face id and a move type

## When to use / not use

- Use when: one face has to move and the walls around it must follow — the body adapts instead of
  gaining a new feature.
- Use cases:
  - Lengthen a boss or a pad without redoing the extrude
  - Push a wall out to clear an interference found late
  - Tilt a face by a degree to fix a fit
  - Adjust a moulded rib height after a test print
  - Correct an imported body whose face sits 0.5 mm off
- Do not use when: the whole body moves (transform the body), or a new shape is needed (extrude).

## Minimal call

```json
{"doc": "<did>", "ws": "<ws>", "elem": "<eid>", "feature_type": "moveFace", "name": "offset cap",
 "values": {"moveFaceType": "offset", "offsetDistance": 10, "moveFaces": ["<faceId>"], "reFillet": false}}
```

## What matters

| Parameter | Typical | Effect | Wrong value |
| --- | --- | --- | --- |
| `moveFaceType` | offset | offset, translate, rotate | rotate needs an axis, not a distance |
| `offsetDistance` | 1–10 mm | positive grows along the face normal | a negative offset on some faces flips the direction — check the bbox |
| `moveFaces` | the face ids | what moves | a face without tangent neighbours cannot follow |
| `reFillet` | false | rebuilds fillets touching the face | true fails when the fillet would self-intersect |

## Verify

An offset of a flat cap by d changes the volume by `face area × d`: the Ø40 cap moved 10 mm added
π·20²·10 = **12 566 mm³** (125 664 → 138 230, measured).

The bbox must grow by exactly d on one axis, and the body count must stay 1.

## Failure modes

| Symptom | Cause | Fix |
| --- | --- | --- |
| `does not match its feature spec` | payload posted as a bare parameter list | wrap it in the `BTFeatureDefinitionCall` envelope — this tool does |
| volume unchanged | the id is a face on another body | pass the face of the target body |
| body explodes | neighbouring faces cannot extend | offset less, or re-fillet |
| wrong direction | normal sign | negative distance, or check the bbox after |

## Related

- `../specs/moveFace.md`
- `../proc-add-feature-from-values.md`
