# shell — hollow a body, optionally leaving a face open

layer: tool
applies_to: generic
spec: ../specs/shell.md
verified: yes — 120 × 80 × 40 box, 2 mm wall, open top → 48 992 mm³ = 384 000 − 116·76·38 (`../app-enclosure-shell-and-fillet.md`)
tools: onshape_shell
requires: a solid body and, for an open shell, the ids of the faces to remove

## When to use / not use

- Use when: a solid shape becomes a container — the outside stays, the inside is offset inward.
- Use cases:
  - Electronics enclosure: box, then shell with the lid face open
  - Cover or lid: shell a shallow box so the mating rim stays flat
  - Bottle, tank or reservoir with one open end
  - Weight reduction on a solid bracket that must keep its outer silhouette
  - Pattern-making: shell a master so the mould wall has a constant thickness
- Do not use when: the wall is created from a face you draw (thicken), or the body must stay solid
  (a pocket is `extrude → REMOVE`).

## Minimal call

```json
{"doc": "<did>", "ws": "<ws>", "elem": "<eid>", "name": "2 mm wall",
 "thickness": 2, "faces": ["JHK"]}
```

## What matters

| Parameter | Typical | Effect | Wrong value |
| --- | --- | --- | --- |
| `faces` | the opening | those faces are removed, the rest offsets | no faces = a closed hollow (a sealed void) |
| `thickness` | 1–3 mm | inward offset by default | larger than the smallest half-dimension collapses the wall |
| `outward` | false | offsets the wall outward instead | the outside size changes, breaking fits |
| `query` | — | FeatureScript selection instead of ids | a query that matches nothing makes a solid shell |

## Verify

`V = V_outer − V_inner`, with the inner box reduced by `2·thickness` on each closed direction and by
`thickness` on the open one. For 120 × 80 × 40, t = 2, open top:

```
384 000 − 116 · 76 · 38 = 48 992 mm³
```

The bbox must be **unchanged** (an inward shell keeps the outside), and the body count stays 1.

## Failure modes

| Symptom | Cause | Fix |
| --- | --- | --- |
| still solid | no face removed | pass at least one face, or accept a closed hollow on purpose |
| bbox grew | `outward: true` | leave it false for a part that must still fit |
| regenerates in ERROR | wall thicker than half the narrowest dimension | thinner wall |
| walls of unequal thickness | the face set left an internal step | shell the plain box before adding bosses |

## Related

- `../specs/shell.md`
- `../app-enclosure-shell-and-fillet.md` — measured shell plus the fillet that follows it
- `thicken.md` — when the wall is a face you drew rather than an offset of a solid
