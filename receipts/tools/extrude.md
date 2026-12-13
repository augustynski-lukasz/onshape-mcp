# extrude — push a sketch region into a solid

layer: tool
applies_to: generic
spec: ../specs/extrude.md
verified: yes — 60 × 60 plate at 10 mm = 36 000 mm³; a 20 × 20 through cut removes 4 000 mm³ (`../../docs/tests/fill.md`)
tools: onshape_extrude
requires: a closed sketch region

## When to use / not use

- Use when: the part is prismatic — one silhouette, one depth.
- Use cases:
  - Plate, bracket blank, boss or pad
  - Cut: a slot, a pocket or a hole through a body (`op: REMOVE`)
  - The starting block for a casting or a moulding, before draft and fillets
  - A construction body used only to cut something else (then delete it)
  - `end_type: THROUGH_ALL` for a cut that must clear whatever depth the part grows to
- Do not use when: the depth is a material property rather than a dimension (`thicken`), the walls need
  a taper (`draft` afterwards), or the section changes along the axis (`loft`).

## Minimal call

```json
{"doc": "<did>", "ws": "<ws>", "elem": "<eid>", "name": "plate", "sketch": "<sketchFeatureId>", "depth": 10}
```

A through cut:

```json
{"sketch": "<holeSketch>", "depth": 10, "op": "REMOVE", "end_type": "THROUGH_ALL"}
```

## What matters

| Parameter | Typical | Effect | Wrong value |
| --- | --- | --- | --- |
| `op` | NEW | ADD merges, REMOVE cuts, INTERSECT keeps the overlap | REMOVE with nothing in the way silently deletes nothing |
| `end_type` | BLIND | SYMMETRIC splits `depth` half each side; THROUGH_ALL ignores it | SYMMETRIC with a one-sided `depth` doubles the part |
| `opposite` | false | flips the direction along the sketch normal | the body lands behind the sketch plane |
| `depth` | part-specific | the only size that matters for a blind extrude | 0 is accepted and builds nothing |

## Verify

`volume = region area × depth` for NEW, and the body count must move by exactly one. A through cut
removes `area × local thickness` — the 20 × 20 hole through a 10 mm plate removes **4 000 mm³**
(36 000 → 32 000).

The bounding box is the fastest check that the direction is right: an extrude of `depth` grows the bbox
by `depth` on the sketch normal only.

## Failure modes

| Symptom | Cause | Fix |
| --- | --- | --- |
| `featureId` but no body | the sketch had no closed region | close the profile (`../proc-closed-profile.md`) |
| the body went the wrong way | `opposite` not set | flip it, or sketch on the other face |
| two overlapping solids | `op: NEW` on a sketch drawn on an existing body | `op: ADD` |
| cut left a skin | BLIND depth shorter than the wall | `THROUGH_ALL` |

## Related

- `../specs/extrude.md`
- `../proc-closed-profile.md` — what a region needs
- `thicken.md` — when the depth is a material, not a dimension
