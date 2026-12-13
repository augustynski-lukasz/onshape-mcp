# Verification log

One entry per run of `scripts/verify-tools.py`. The current numbers live in
[`verification-report.md`](verification-report.md); this file only records what each run changed, so
that the report stays a snapshot instead of growing corrections.

## Run 1 — first pass, 4 of 7

| check | result | note |
| --- | --- | --- |
| `split` | PASS | bodies 2, volume 200 000 mm³ |
| `delete_bodies` | PASS | bodies 0 |
| `intersection_curve` | PASS | length 49.44 mm |
| `construction_plane` | PASS *(wrong)* | only a `featureId` was checked |
| `sweep` (3D curve) | FAIL | bodies 2 → 2 |
| `wrap` | FAIL | volume unchanged |
| `rib` | FAIL | volume unchanged |

The harness had been broken three ways before it produced this table: the launcher path was hardcoded
(`ONSHAPE_MCP_RUN` now), the helper still unpacked `(error, payload)` tuples after a refactor, and the
store of the error text was discarded — which is why a failing call looked like a passing one.

## Interlude — the plane was in ERROR

Reported from the UI: the `pl-cp` plane in the *verify 3d sweep* studio read
*"Curve point plane requires a curve and a point"*. The check had accepted a feature id as proof of a
working plane.

Fixes: `buildConstructionPlane` gained `curveFeature` (the curve **and** its first vertex, via
`qUnion` of `qCreatedBy(EDGE)` and `qNthElement(qCreatedBy(VERTEX), 0)`), and the check now requires a
sketch created on the plane to report a solve status.

## Interlude — the sweep was never the sweep

The profile was landing at the document origin because a sketch on a construction plane keeps the
**global** coordinate system. Reading `sketchMatrix`, projecting the curve's first vertex into sketch
coordinates and drawing the wire there made the sweep work immediately.

`PIERCE` between the profile centre and the curve was tested and does not move the profile, so that
route is closed.

## Run 2 — 5 of 7

`split`, `delete_bodies`, `intersection_curve`, `construction_plane` and `sweep` pass;
`sweep` now reports **bodies 2 → 3, volume +1 398 mm³** against an analytic `π·3²·49.44 = 1 398 mm³`.
`wrap` and `rib` remain silent no-ops.

The check itself gained the coordinate projection, so the harness verifies the working method rather
than a lucky placement.

## Tool-by-tool tests — draft (2026-12-13)

The verification pass above runs several tools in one studio. New tools are now checked **one per
document**, each document created inside the Onshape **Tests** folder, with a report in
`docs/tests/<tool>.md`.

`onshape_draft`: PASS. 40³ box, four side faces drafted 3° against the bottom cap, volume
64 000 → **70 943 mm³** against a predicted 70 943 outward. Two fixes came out of it: the builder sent
`oppositeDirection` while the spec declares `pullDirection` (unknown ids are dropped silently), and
`onshape_create_document` sent `folderId` where the REST body wants `parentId`.

## Tool-by-tool tests — thicken (2026-12-13)

`onshape_thicken`: PASS, but it had never worked. The builder posted a bare `BTMFeature-134` instead
of the `BTFeatureDefinitionCall-1406` envelope, and the API rejected it with
"Could not resolve type id 'BTMFeature-134' as a subtype of … BTFeatureDefinitionCall" while the tool
returned `ok: true` and no `featureId`. Rebuilt on `featureCall`; a 60 × 40 sketch region at 2 mm now
measures **4 800 mm³**, exactly 60 × 40 × 2.
