# chamfer — bevel an edge

layer: tool
applies_to: generic
spec: ../specs/chamfer.md
verified: yes — 40 mm cube, one vertical edge at 5 × 45° → 64 000 → 63 500 mm³ (`../../docs/tests/chamfer.md`)
tools: onshape_chamfer
requires: the deterministic ids of the edges (from `onshape_get_body_details` → `edges[].id`)

## When to use / not use

- Use when: the edge needs **breaking**, not strengthening — a sharp corner is a cut hazard, a burr, a
  lead-in, or a weld prep.
- Use cases:
  - Deburring a machined outline: 0.2–0.5 mm
  - Lead-in on a shaft so a bearing or a hose slides on: 1 × 45°
  - Weld prep: 2 × 45° on a plate that meets another at 90°
  - Casting corner relief so the tool can reach the fillet
  - Hex or square bar: chamfer the corners so it enters a round bore
- Do not use when: the corner carries load or the part is printed and wants a smooth root — that is a
  fillet. Also not for a cosmetic taper across a whole face — that is `draft.md`.

## Minimal call

```json
{"doc": "<did>", "ws": "<ws>", "elem": "<eid>", "name": "5x45",
 "edges": ["JHJ"], "width": 5}
```

## What matters

| Parameter | Typical | Effect | Wrong value |
| --- | --- | --- | --- |
| `edges` | one or more edge ids | the selection — note the argument is `edges`, not `edge_ids` | `edge_ids` answers *No selection: pass edges, query, feature, all, or circular* |
| `width` | 0.2–5 mm | offset on both faces for `EQUAL_OFFSETS` | wider than half the face collapses the corner |
| `type` | `EQUAL_OFFSETS` | `TWO_OFFSETS` (two widths) or `OFFSET_ANGLE` (width + angle) | an angle chamfer needs `type: OFFSET_ANGLE` **and** `angle` |
| `circular` / `feature` / `all` | — | alternative selections: all circular edges, every edge of a feature, everything | `all` on a filleted body chamfers the fillets too |

## Verify

`volume removed = (w² / 2) · L` for a 45° chamfer on a straight edge of length L.

The 40 mm cube, one vertical edge, w = 5: **500 mm³** — measured 64 000 → 63 500 mm³ exactly.

Do not accept a percentage tolerance here: 500 mm³ is 0.8 % of the body, so a 1 % window passes a
chamfer that never ran. Compare to the analytic answer within 1 mm³ and require a `featureId`.

## Failure modes

| Symptom | Cause | Fix |
| --- | --- | --- |
| *No selection* | argument sent as `edge_ids` | use `edges` |
| volume unchanged, no error | wrong edge (an edge shared with a face that absorbs the cut) | pick the id by its two endpoints from `bodydetails` |
| chamfer wider than expected | `EQUAL_OFFSETS` applies `width` on both faces | a 5 mm chamfer eats 5 mm on each side |

## Related

- `../specs/chamfer.md`
- `../../docs/tests/chamfer.md`
- `fillet.md` — the same selection rules, rounded instead of beveled
