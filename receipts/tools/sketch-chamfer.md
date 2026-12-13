# sketch chamfer — a rectangle with cut corners

layer: tool
applies_to: generic
spec: ../specs/newSketch.md
verified: no — geometry is unit-tested; the live sketch has not been created yet (features bucket blocked)
tools: onshape_sketch_chamfer
requires: nothing

## When to use / not use

- Use when: the corner cut belongs in the profile, not in the solid — the plate is cut from sheet, or
  the corner must be chamfered before a bend.
- Use cases:
  - Plate corner relief so it clears a weld fillet
  - Lead-in on a square bar so it enters a bore
  - Printed bracket with cut corners instead of fillets
  - Cover plate that must not have a sharp corner at a seal
  - Locating plate with 45° corners for orientation
- Do not use when: the edge of a solid needs a bevel (the `chamfer` feature), or the corner should be
  round (rectangle `fillets`).

## Minimal call

```json
{"doc": "<did>", "ws": "<ws>", "elem": "<eid>", "name": "plate",
 "corner1": [0, 0], "corner2": [80, 50], "distance": 6}
```

`corners: ["bl", "tr"]` chamfers only the named ones.

## What matters

| Parameter | Typical | Effect | Wrong value |
| --- | --- | --- | --- |
| `distance` | 3–10 mm | the leg length along **both** sides — a 45° cut | a distance over half the short side leaves no rectangle |
| `corners` | all four | which corners are cut | an omitted corner stays sharp and the plate no longer sits flat |
| entities | 4 + one per cut corner | sides are trimmed to the cut | 8 entities for four cuts |

## Verify

Each 45° corner removes `d²/2` from the profile; four corners on 80 × 50 with d = 6:
4 000 − 4 · 18 = **3 928 mm²**, bbox still 80 × 50. Extruded 3 mm: 11 784 mm³.

Note the bbox does **not** shrink: the cut is inside the original rectangle. A bbox smaller than the
rectangular envelope means the `distance` was applied to the wrong corners.

## Failure modes

| Symptom | Cause | Fix |
| --- | --- | --- |
| profile does not close | the cut line endpoints were not tied to the trimmed sides | the builder writes those COINCIDENT pairs; a hand-written sketch needs them |
| one corner still sharp | `corners` list omitted it | list all four |
| sides shorter than expected | `distance` taken from both ends | `distance` is per corner, so a 80 mm side loses `2·d` |

## Related

- `../ref-sketch-tools.md`
- `../tools/chamfer.md` — the same cut on a solid edge
