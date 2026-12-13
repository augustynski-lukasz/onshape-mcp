# revolve — spin a profile around an axis

layer: tool
applies_to: generic
spec: ../specs/revolve.md
verified: yes — rectangle x 10..30, y 0..40, 360° → 100 531 mm³, bbox 60 × 60 × 40 (`../../docs/tests/revolve.md`)
tools: onshape_revolve, onshape_create_sketch
requires: a sketch with a closed profile **and** a construction line — the tool takes its axis from the sketch

## When to use / not use

- Use when: the part is turned — every cross-section is a circle around one axis.
- Use cases:
  - Shaft, spindle or pin with steps and a shoulder
  - Pulley, V-belt sheave or handwheel rim
  - Nozzle, funnel, bottle neck or a bell mouth
  - Ring or torus: a circle profile with a construction line through its offset
  - A lathe-turned knob or a cap with a knurl band (revolve, then pattern the knurl)
- Do not use when: the profile changes along the axis (loft), or the part is a wall of constant
  thickness around a non-circular outline (extrude + shell).

## Minimal call

```json
{"doc": "<did>", "ws": "<ws>", "elem": "<eid>", "name": "tube", "sketch": "<sketchFeatureId>", "angle": 360}
```

The sketch holds both entities:

```json
{"type": "rectangle", "corner1": [10, 0], "corner2": [30, 40]}
{"type": "line", "construction": true, "start": [0, 0], "end": [0, 40]}
```

For a revolve around something other than a sketch line, pass `axis_ids` or an `axis` query and
`type: BLIND` with `angle`.

## What matters

| Parameter | Typical | Effect | Wrong value |
| --- | --- | --- | --- |
| construction line | on the axis | the axis is found with `qConstructionFilter(…, ConstructionObject.YES)` | a profile with no construction line has no axis — the call cannot revolve |
| profile offset from the axis | r_inner ≥ 0 | offset > 0 gives a tube; touching the axis gives a solid | a profile crossing the axis self-intersects |
| `angle` | 360 | partial revolve for a sector | 0 or >360 is rejected |
| `type` | FULL | `BLIND` + `angle` for a partial turn | FULL ignores `angle` |

## Verify

- Tube between r_inner and r_outer over height h: `π · (R² − r²) · h` → **100 531 mm³** for 10..30 × 40.
- Solid: `π · R² · h`.
- Torus from a circle of radius a at distance R: `2 · π² · R · a²`.
- The bounding box must be square in the two radial directions (60 × 60 here) — a non-square bbox means
  the profile was not centred on the axis.

## Failure modes

| Symptom | Cause | Fix |
| --- | --- | --- |
| `Could not find axis` / nothing built | no construction line in the sketch | add `{"type": "line", "construction": true}` on the axis |
| a disc instead of a tube | the profile touches the axis | move the profile out by the wall thickness |
| half a part | `type: BLIND` with the default angle | `angle: 360` or `type: FULL` |
| self-intersecting body | the profile crosses the axis | keep every point on one side |

## Related

- `../specs/revolve.md`
- `../../docs/tests/revolve.md`
- `../proc-spring-from-helix.md` — the other way to make a coil
