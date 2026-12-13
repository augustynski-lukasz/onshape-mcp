# hole — cut a hole with a sketched profile

layer: tool
applies_to: generic
spec: ../specs/extrude.md
verified: no — the tool has never been called; every hole in the measured builds went through extrude REMOVE
tools: onshape_hole
requires: a closed sketch (circle, slot, any profile)

## When to use / not use

- Use when: the hole is a plain cut and the sketch already carries the shape.
- Use cases:
  - Bolt clearance hole through a plate
  - Cable pass-through in a sheet panel
  - Bearing bore with a slip fit
  - Slot for adjustment
  - Lightening holes in a bracket
- Do not use when: the hole needs a counterbore, a countersink or a thread — the native `hole` and
  `externalThread`/`hole` features in `specs/` do that, and this tool is a plain cut.

## Minimal call

```json
{"doc": "<did>", "ws": "<ws>", "elem": "<eid>", "name": "Ø10",
 "sketch": "<circleSketch>", "end_type": "THROUGH_ALL", "opposite": true}
```

## What matters

| Parameter | Typical | Effect | Wrong value |
| --- | --- | --- | --- |
| `end_type` | THROUGH_ALL | no depth needed, clears whatever is in the way | BLIND with a short depth leaves a skin |
| `opposite` | true on a sketch drawn on a face | a face sketch points out of the body | the cut goes into empty space and removes nothing |
| `depth` | — | only for BLIND | ignored with THROUGH_ALL |

## Verify

`removed volume = hole area × local thickness`. Ø10 through 10 mm: π·25·10 = **785 mm³**. The body
count stays 1 and the volume drops by that amount.

A cut that changes nothing while reporting OK is almost always the direction: flip `opposite`.

## Failure modes

| Symptom | Cause | Fix |
| --- | --- | --- |
| OK, no material removed | sketch points out of the body | `opposite: true` |
| hole stops halfway | BLIND with the plate thicker than the depth | THROUGH_ALL |
| hole in the wrong place | sketch plane offset | sketch on the face or dimension from it |

## Related

- `extrude.md` — the same operation with a full parameter set
- `../specs/extrude.md`
