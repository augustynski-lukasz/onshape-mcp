# sweep — drag a profile along a path

layer: tool
applies_to: generic
spec: ../specs/sweep.md
verified: yes — Ø6 wire along a 49.44 mm 3D curve added 1 398 mm³ (`../app-pipe-along-3d-curve.md`)
tools: onshape_sweep
requires: a profile sketch and a path (sketch, edge, or curve feature)

## When to use / not use

- Use when: a constant section follows a route — the section does not change, only the direction does.
- Use cases:
  - Pipe, hose or cable run between two ports
  - Spring coil: sweep a circle along a helix (`helix.md`)
  - Wire clip or a handle bent from rod
  - Gasket or seal following a groove
  - Ribbon or trim along a body edge
  - Pipe along the intersection of two surfaces: `path_feature` takes the curve
- Do not use when: the section changes along the path (loft with sections), or the path is a simple
  line (extrude).

## Minimal call

```json
{"doc": "<did>", "ws": "<ws>", "elem": "<eid>", "name": "pipe",
 "profile": "<profileSketch>", "path": "<pathSketch>"}
```

Along a 3D curve use `path_feature` instead of `path`:

```json
{"profile": "<wireSketch>", "path_feature": "<intersectionCurveFeature>"}
```

## What matters

| Parameter | Typical | Effect | Wrong value |
| --- | --- | --- | --- |
| profile position | on the path start, in SKETCH coordinates | the sketch keeps the global frame, so the profile lands at the document origin unless placed explicitly | sweep accepted, no body: the profile is ~30 mm off the path |
| `path_feature` | a curve or edge feature | path from geometry, not a sketch | passing a sketch id there fails |
| `twist_type` | none | TURNS/ANGLE/PITCH rotate the profile along the path | a twist on a round profile is invisible — check with a flat one |
| `profile_control` | NONE | KEEP_ORIENTATION/LOCK_FACES/LOCK_DIRECTION stop the profile rotating with the path | a wire along a 3D curve looks twisted without it |

## Verify

`added volume = profile area × path length`. Ø6 wire on 49.44 mm: π·9·49.44 = **1 398 mm³**, measured
1 398, bodies 2 → 3.

For a spring the coil length is `√((π·D)² + p²)` per turn: Ø40 coil, 5 turns, pitch 10 → 630.3 mm of
path, tube Ω4 → 7 921 mm³ analytic, 7 106 mm³ measured (the sweep compresses at the seams).

## Failure modes

| Symptom | Cause | Fix |
| --- | --- | --- |
| accepted, no new body | profile not on the path | place it at the curve's start, in sketch coordinates (`../ref-3d-curves-and-planes.md`) |
| degenerate tube (631 mm³ instead of 7 900) | profile plane parallel to the path direction | put the profile on the plane normal to the tangent |
| profile rotates visibly | `profile_control` left at NONE | `KEEP_ORIENTATION`, or lock a direction |
| path not found | sketch id passed as `path_feature` | use `path` for sketches, `path_feature` for curves/edges |

## Related

- `../specs/sweep.md`
- `../app-pipe-along-3d-curve.md`
- `../proc-spring-from-helix.md`
