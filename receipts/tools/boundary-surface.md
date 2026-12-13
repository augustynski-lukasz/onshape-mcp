# boundary surface — fit one surface to a four-sided boundary

layer: tool
applies_to: generic
spec: ../specs/boundarySurface.md
verified: yes — 400 mm² patch on one face; a 40 × 35 wall bridging two plates and a 20 × 20 lid over a
  window in one plate, both confirmed in the UI (the automated area check cannot see these patches yet:
  `../../docs/tests/boundary-surface.md`)
tools: onshape_boundary_surface
requires: two U curves and two V curves that intersect at their ends, all belonging to **one body**;
  the only measured success landed on a face that already existed

## When to use / not use

- Use when: a patch has to span four curves and blend into the geometry around them — the tool that
  replaces a trimmed loft for a single freeform face.
- Use cases:
  - Fairing between two edges of a moulding, with G1 tangency to both
  - Duct or plenum transition: one profile at the inlet, a different one at the outlet
  - Repair a missing face in an imported surface where four boundary curves survive
  - Blend a fillet-like transition without actually building a fillet
  - Roof or panel between four rails where a loft would twist
- Do not use when: there are only two boundary curves (loft), the hole is planar and closed (fill), or
  the result must be a solid (this makes a sheet body).

## Minimal call

```json
{"doc": "<did>", "ws": "<ws>", "elem": "<eid>", "name": "patch",
 "u_profiles": [{"ids": ["JHV"]}, {"ids": ["JHR"]}],
 "v_profiles": [{"ids": ["JHB"]}, {"ids": ["JHF"]}]}
```

## What matters

| Parameter | Typical | Effect | Wrong value |
| --- | --- | --- | --- |
| `u_profiles` | two curves in one direction | the span direction | two parallel curves with no crossing V gives ERROR |
| `v_profiles` | two curves crossing both U curves | the other direction | V curves that do not touch U ends regenerate in ERROR |
| `condition` | default | `normal_to_profile`, `tangent_to_profile`, `match_tangent`, `match_curvature` | a condition that needs a reference face without a `reference` id fails |
| `merge` | false | true merges into the solids it touches | false leaves a sheet body |

## Verify

Two instruments, in order of reliability:

1. **Sketch on the patch.** `onshape_sketch_circle` with `plane_feature: "<boundaryFeatureId>"`, then
   read `sketchSolveStatus` from `onshape_get_sketch_info`. A solved sketch (with a `sketchMatrix` at the
   expected height) proves the surface exists and is usable. Measured on a 20 × 20 window lid: sketch
   solved `UNDEFINED`, matrix `z = 10 mm`.
2. **Area**, when the surface is a separate sheet body: `evArea` over
   `qBodyType(qCreatedBy(makeId(fid), BodyType.BODY), BodyType.SHEET)` — 400 mm² for the four edges of a
   40 × 10 face. Footnote: this enumeration missed the bridge and window patches, so a zero result here
   is **not** proof that the patch is missing.

A planar boundary must give the area of that face; a non-planar one needs an analytic expectation (a
cylindrical band is `R · θ · h`).

## Failure modes

| Symptom | Cause | Fix |
| --- | --- | --- |
| `does not match its feature spec` | an item sent with four parameters | profile items carry five: `uProfileEntities`, `uCondition`, `uMagnitude`, `uReference`, `uDirection` |
| regenerates in ERROR | U and V curves do not intersect | pick two edges in one direction and two crossing them |
| created, nothing in `measure` or `bodydetails` | the patch is a **surface**, invisible to both tools | this is expected, not a failure — confirm in the UI or find a surface-aware query |
| patch missing after a sketch-only boundary | four sketch curves were used | the two confirmed successes used body edges; sketch profiles have not been confirmed |
| nothing visible afterwards | the result is a sheet body | check with FeatureScript, not `measure` |
| patch bows the wrong way | the U/V assignment is swapped | swap the arrays |

## Related

- `../specs/boundarySurface.md`
- `../ref-feature-payload-skeletons.md`
- `../../docs/tests/boundary-surface.md` — the measured run and the pending bridge test
