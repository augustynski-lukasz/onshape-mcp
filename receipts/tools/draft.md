# draft — taper faces away from a neutral plane

layer: tool
applies_to: generic
spec: ../specs/draft.md
verified: yes — 64 000 → 70 943 mm³, four faces at 3° (`../../docs/tests/draft.md`)
tools: onshape_draft
requires: a body, the id of the face that keeps its size, and the ids of the faces to taper

## When to use / not use

- Use when: the part has to leave a mould, a die or a print bed without dragging on the walls.
- Use cases:
  - Casting pattern: 1–3° on every wall that pulls out of the sand
  - Injection-moulded cover: draft on the outside, straight walls on mating faces
  - Deep-drawn sheet part: draft on the walls that leave the punch
  - 3D print of a tall wall: 1° to stop the elephant-foot and the layer ridge
- Do not use when: the edge only needs breaking — that is `chamfer.md`; or when the wall must be
  strengthened — that is a fillet at the root, not a taper.

## Minimal call

A 40 × 40 × 40 box, the four side faces tapered against the bottom cap:

```json
{"doc": "<did>", "ws": "<ws>", "elem": "<eid>", "name": "draft 3",
 "neutral_face_id": "JHG", "face_ids": ["JHW", "JHC", "JHO", "JHS"], "angle": 3}
```

`neutral` / `faces` take a FeatureScript query instead of ids when the faces are not a fixed set.

## What matters

| Parameter | Typical | Effect | Wrong value |
| --- | --- | --- | --- |
| `neutral_face_id` | the face at z = 0 | that face keeps its size; everything tapers away from it | drafting from a side face skews the part instead of tapering it |
| `face_ids` | the walls, not the caps | which faces move | including a cap leaves it drafted relative to nothing |
| `angle` | 1–3° | taper per side | 0 is a no-op; 5°+ visibly distorts a tall wall |
| `opposite_direction` | false | false = outward, true = inward | the part grows when you meant to shrink it |

## Verify

Four faces at angle θ over height h give

```
V = ((a + 2·h·tanθ)³ − a³) / (6·tanθ)      outward
V = (a³ − (a − 2·h·tanθ)³) / (6·tanθ)      inward
```

For the 40 mm box at 3°: **70 943 mm³** outward, 57 526 mm³ inward — measured 70 943 mm³.

The top face grows by `2·h·tanθ` = 4.19 mm, so the top cap is 44.19 mm square. Measuring the two
opposite *side* faces gives 42.096 mm: that is the width at mid-height, not the top edge.

## Failure modes

| Symptom | Cause | Fix |
| --- | --- | --- |
| volume grew, part got wider | draft goes **outward** by default (`pullDirection: false`) | `opposite_direction: true` |
| the direction flag seems ignored | it was sent as `oppositeDirection`, which `draft` does not declare | the spec's id is `pullDirection` |
| nothing changed | `face_ids` were the caps, or the neutral face is parallel to them | draft the walls |
| parameter rejected | `sampleSize`-style tail parameters omitted | `draft` needs its whole list — see `../ref-feature-payload-skeletons.md` |

## Related

- `../specs/draft.md` — every parameter, enum and visibility condition
- `../app-casting-with-draft.md` — a cast part built around this tool
- `../../docs/tests/draft.md` — the measured run and the four lessons it produced
