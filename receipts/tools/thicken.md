# thicken — turn a sketch region into a wall of a given thickness

layer: tool
applies_to: generic
spec: ../specs/thicken.md
verified: yes — 60 × 40 region at 2 mm → 4 800 mm³ (`../../docs/tests/thicken.md`)
tools: onshape_thicken
requires: a closed sketch region; nothing else

## When to use / not use

- Use when: the design is a *panel*, not a solid — the sketch is the face you care about and the
  thickness is a property of the material.
- Use cases:
  - Sheet-metal-like bracket modelled as a flat outline plus 2 mm
  - Gasket, washer or shim: outline plus 0.5–1 mm
  - Printed enclosure wall built from one profile instead of an extrude + shell
  - Quick "does this panel fit" study before committing to a real sheet-metal part
- Do not use when: the depth is a real dimension of the part (extrude), or the body already exists and
  only its wall must change (shell).

## Minimal call

```json
{"doc": "<did>", "ws": "<ws>", "elem": "<eid>", "name": "2 mm sheet",
 "sketch": "<sketchFeatureId>", "thickness": 2}
```

## What matters

| Parameter | Typical | Effect | Wrong value |
| --- | --- | --- | --- |
| `sketch` | the region's sketch | the only input geometry | an open sketch has no region and thickens nothing |
| `thickness` | 0.5–3 mm | wall thickness, one-sided from the sketch plane | 0 is silently accepted and makes no body |
| `midplane` | false | true grows half to each side of the sketch plane | one-sided growth moves the face you dimensioned |
| `opposite` | false | flips which side grows | the panel lands behind the datum |
| `op` | NEW | ADD/REMOVE merge with existing bodies | NEW on top of a body leaves two overlapping solids |

## Verify

`volume = region area × thickness`. For the 60 × 40 rectangle at 2 mm: **4 800 mm³**, one body.

Two sanity checks that catch a silent failure: the body count must become 1, and the bounding box must
grow by `thickness` on **one** axis only (or by half of it on both sides with `midplane`).

## Failure modes

| Symptom | Cause | Fix |
| --- | --- | --- |
| `ok: true`, no `featureId`, no body | payload posted as a bare `BTMFeature-134` instead of the `BTFeatureDefinitionCall` envelope | this tool wraps it; a hand-written call must too |
| volume right, panel on the wrong side | `opposite` not set | flip it, or use `midplane` |
| no body at all | the sketch has no closed region | close the profile first (`../proc-closed-profile.md`) |

## Related

- `../specs/thicken.md`
- `../../docs/tests/thicken.md` — the run, including the envelope bug
- `../app-enclosure-shell-and-fillet.md` — the alternative route when a solid already exists
