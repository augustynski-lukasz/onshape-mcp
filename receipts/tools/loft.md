# loft — build a solid through a series of profiles

layer: tool
applies_to: generic
spec: ../specs/loft.md
verified: yes — r20 → r10 over 100 mm: 73 304 mm³ plain, 72 270 mm³ with tangent_to_profile at both ends
tools: onshape_loft
requires: 2+ closed sketch sections, each with the SAME edge count and edge types

## When to use / not use

- Use when: the cross-section changes along the part — a duct that morphs, a blade that twists, a
  handle that flattens.
- Use cases:
  - Duct or plenum transition between a round inlet and a rectangular outlet
  - Propeller or fan blade: aerofoil sections along the span
  - Bottle shoulder between the body and the neck
  - Handle that starts round and ends flat
  - Transition piece between two welded profiles
- Do not use when: the sections are identical (extrude), the part is turned (revolve), or the span is a
  single profile following a path (sweep).

## Minimal call

```json
{"doc": "<did>", "ws": "<ws>", "elem": "<eid>", "name": "duct",
 "sections": ["<sketchA>", "<sketchB>", "<sketchC>"], "op": "NEW"}
```

With conditions and guides:

```json
{"sections": ["A", "B"], "start_condition": "tangent_to_profile", "end_condition": "tangent_to_profile",
 "guides": ["JKC"]}
```

## What matters

| Parameter | Typical | Effect | Wrong value |
| --- | --- | --- | --- |
| `sections` | 2–6 sketches, root first | the order defines the loft direction | sections with different edge counts fail to regenerate |
| `start_condition`/`end_condition` | default | tangent/normal/curvature at the ends | tangent at both ends pulls the middle in: 73 304 → 72 270 mm³ |
| `guides` | geometry ids | rails the loft must follow | a guide that misses a section gives an unguided loft |
| `op` | NEW | ADD merges, REMOVE cuts | NEW on an overlapping body leaves two solids |

## Verify

Plain loft between circle r20 and r10 over h = 100: `π·h·(R² + Rr + r²)/3` = **73 304 mm³**, one body,
bbox 40 × 100 × 40.

With `tangent_to_profile` at both ends the same sections give **72 270 mm³** — the tangency pulls the
wall in, so the number moves even though the sections did not.

## Failure modes

| Symptom | Cause | Fix |
| --- | --- | --- |
| regenerates in ERROR | sections do not share edge count/types | give every section the same construction |
| twisted body | the sections are rotated relative to each other | align start points, or split into two lofts |
| guide ignored | `guidesArray` item missing a parameter | a guide item needs `guideEntities`, `guideDerivativeType`, `guideDerivativeMagnitude` |
| `does not match its feature spec` | wrong enum name | the payload enum is `LoftEndDerivativeType`, not `LoftStartCondition` |

## Related

- `../specs/loft.md`
- `../proc-loft-guides-and-conditions.md`
- `../app-hub-with-curved-blades.md`
