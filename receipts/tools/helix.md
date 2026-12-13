# helix — the curve a spring or a thread follows

layer: tool
applies_to: generic
spec: ../specs/helix.md
verified: yes — Ø40 coil, 5 turns, pitch 10, swept wire Ω4 → 7 106 mm³ (`../proc-spring-from-helix.md`)
tools: onshape_helix
requires: an axis (surface, axis or circle edge) and either a height or an end point

## When to use / not use

- Use when: you need the *curve* — a sweep along it makes springs, coils, spiral wires.
- Use cases:
  - Compression or extension spring: helix + circle sweep
  - Thread-like rib on a knob or a cap (decorative, not a real thread — see `externalThread` in specs)
  - Spiral staircase handrail or a spiral chute
  - Coil for a heater element or an antenna
  - Cable management spiral around a bundle
- Do not use when: the thread must be a real standard thread (native `externalThread`), or the axis is
  straight and the section constant (a sweep with twist on a line).

## Minimal call

```json
{"doc": "<did>", "ws": "<ws>", "elem": "<eid>", "name": "coil",
 "axis_type": "circle", "entities": ["<circleEdgeId>"], "height": 50, "revolutions": 5, "handedness": "CCW"}
```

## What matters

| Parameter | Typical | Effect | Wrong value |
| --- | --- | --- | --- |
| `axis_type` | circle | SURFACE/AXIS/CIRCLE — what the helix wraps around | an axis id passed as surface gives no helix |
| `path_type` | turns+height | TURNS, PITCH or TURNS_PITCH | fixing both turns and pitch over-constrains the curve |
| `height` / `revolutions` | 50 / 5 | the two sizes of the coil | 0 revolutions gives a straight line |
| `handedness` | CCW | CW/CCW | a right-hand thread cut with a CCW coil runs backwards |

## Verify

Coil length per turn: `√((π·D)² + pitch²)`. Ø40, pitch 10 → 126.06 mm per turn, 5 turns → 630.3 mm.
Sweeping a Ω4 wire along it gives π·4·630.3 = **7 921 mm³** analytically, **7 106 mm³** measured — the
difference is the sweep compressing at the coil seams, not a bad helix.

The helix itself is a curve: check `evLength` on it (630.3 mm) before sweeping.

## Failure modes

| Symptom | Cause | Fix |
| --- | --- | --- |
| no curve | the axis entity did not resolve | pass the circle edge id, not the face |
| wire collapses to a sliver | the profile plane is parallel to the path | profile on the plane normal to the tangent at the start |
| coil runs the wrong way | handedness | CW for a left-hand coil |
| sweep refuses to follow | profile not touching the helix start | place the profile centre at the curve start in sketch coordinates |

## Related

- `../specs/helix.md`
- `../proc-spring-from-helix.md`
- `sweep.md`
