# pattern — repeat a feature or a body

layer: tool
applies_to: generic
spec: ../specs/circularPattern.md
verified: partly — 2-blade propeller built with a circular PART pattern; no isolated measurement yet
tools: onshape_circular_pattern, onshape_linear_pattern
requires: the entity to repeat and an axis (circular) or a direction (linear)

## When to use / not use

- Use when: the part has symmetry and building one instance is enough.
- Use cases:
  - Propeller or fan blades around a hub
  - Bolt circle on a flange
  - Cooling slots or fins around a cylinder
  - Holes in a row along a rail
  - Ribs repeated inside an enclosure
- Do not use when: the instances differ (build them), or the body passes through the mirror plane
  (that is `mirror.md`, and it fails there too).

## Minimal call

```json
{"doc": "<did>", "ws": "<ws>", "elem": "<eid>", "name": "blades",
 "entities": "<query for the blade feature or body>", "type": "PART",
 "axis_ids": ["<axisEdgeOrPlaneId>"], "count": 2, "angle": 360, "equal_spacing": true}
```

## What matters

| Parameter | Typical | Effect | Wrong value |
| --- | --- | --- | --- |
| `type` | PART | PART repeats bodies, FEATURE repeats the feature | FEATURE on a body leaves copies behind as separate solids |
| `count` | 2–12 | total number of instances, including the original | count: 1 is a no-op |
| `angle` / `equal_spacing` | 360 / true | full circle or a partial arc | `angle: 360` with `equal_spacing: false` stacks everything |
| `axis_ids` | an edge or a construction axis | the rotation axis | a plane id where an axis is expected fails |

## Verify

`V_total = count × V_instance` for PART patterns that do not overlap; if instances merge, the union
volume applies. The body count tells the truth: `count` bodies for PART, 1 merged body after a union.

## Failure modes

| Symptom | Cause | Fix |
| --- | --- | --- |
| nothing appears | `type: FEATURE` with a body selection | `type: PART` |
| instances overlap exactly | `angle` 0 or 360 with `equal_spacing: false` | `equal_spacing: true` |
| axis not found | a plane was passed | pass an edge or a construction axis |
| pattern leaves separate solids | expected for PART | union them (`boolean.md`) |

## Related

- `../specs/circularPattern.md`
- `boolean.md`
- `../app-hub-with-curved-blades.md`
