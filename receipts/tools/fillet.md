# fillet — round an edge or a corner

layer: tool
applies_to: generic
spec: ../specs/fillet.md
verified: yes — R5 on four 40 mm vertical edges removed 858 mm³, matching (1 − π/4)·r²·L (`../app-enclosure-shell-and-fillet.md`)
tools: onshape_fillet
requires: deterministic edge ids, or a FeatureScript query selecting them

## When to use / not use

- Use when: the corner carries load, the part is handled, or material must flow through the corner.
- Use cases:
  - Stress relief at a step on a shaft — the classic fatigue-crack site
  - Casting: internal corners need a fillet or the mould tears
  - Printed part: fillet the root so the layer lines are not a notch
  - Rounded end of a slot or a hand grip: comfort and no burr
  - Sheet-metal substitute: a large radius instead of a sharp fold line
- Do not use when: only the edge needs breaking (chamfer), the part must sit flat on that face (a
  fillet lifts the contact), or the radius is bigger than the adjacent face.

## Minimal call

```json
{"doc": "<did>", "ws": "<ws>", "elem": "<eid>", "name": "R5", "edges": ["JHJ", "JHK"], "radius": 5}
```

`feature` (every edge a feature made), `circular` (all circular edges), `all`, or `query` work instead
of `edges`.

## What matters

| Parameter | Typical | Effect | Wrong value |
| --- | --- | --- | --- |
| `edges` | the convex edges | selection | a concave edge rounds the other way and can eat the wall |
| `radius` | 0.5–5 mm | removed volume grows with r² | r larger than the neighbouring face fails to regenerate |
| `type` | EDGE | `FULL_ROUND` replaces the face between two edges | FULL_ROUND needs two opposite edges, not one |
| `radius_variable` | — | drives r from the variable table | a variable that does not exist fails at regeneration |

## Verify

For a convex 90° edge of length L and radius r the material removed is

```
(1 − π/4) · r² · L  ≈ 0.2146 · r² · L
```

R5 on four 40 mm vertical edges: 0.2146 · 25 · 160 = **858 mm³** — measured 48 992 → 48 134 mm³, exact.

A concave edge *adds* material instead. Either way the bbox must not change, and the volume must move
by the predicted amount — a `featureStatus: OK` with an unchanged volume means the selection was empty.

## Failure modes

| Symptom | Cause | Fix |
| --- | --- | --- |
| accepted, volume unchanged | the edge ids did not resolve | take the ids from `bodydetails` `edges[].id` |
| regenerates in ERROR | radius larger than the adjacent face | smaller r, or fillet the pair together |
| the whole face vanished | `FULL_ROUND` on a single edge | `type: EDGE` |
| sharp corner still there | `circular` selected the holes, not the corner | select by id |

## Related

- `../specs/fillet.md`
- `../app-enclosure-shell-and-fillet.md` — the measured run on a shelled box
- `chamfer.md` — the same selection rules, beveled instead of rounded
