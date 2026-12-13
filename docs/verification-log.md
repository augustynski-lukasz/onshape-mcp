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

## Tool-by-tool tests — revolve and chamfer (2026-12-13)

`onshape_revolve`: PASS. Rectangle x 10..30, y 0..40 with a construction line on x = 0, revolved 360°
→ one body, **100 531 mm³** against π(30² − 10²)·40, bbox 60 × 60 × 40.

`onshape_chamfer`: PASS. 40 mm cube, one vertical edge at 5 × 45° → 64 000 → **63 500 mm³**, exactly
5²/2 × 40. Two things it taught:

- the selection argument is `edges`, not `edge_ids` (the call answered "No selection: pass edges,
  query, feature, all, or circular");
- a 1 % tolerance printed PASS on a run where the chamfer never ran, because 64 000 vs 63 500 is
  inside 1 %. The criterion is now an exact volume plus a feature id.

`bodydetails` does return the twelve edges under `edges[].geometry.startPoint/endPoint`, so an edge
can be picked by geometry without FeatureScript; the attempt to filter edges with `evEdgeCurve`
through `eval_featurescript` failed on the function signature and was dropped.

## Tool-by-tool tests — fill (2026-12-13)

`onshape_fill`: PASS, but it had never run either. Three layered fixes:

1. a fill **item** needs three parameters — `continuity`, `adjacentFaces`, `entities`; omitting
   `adjacentFaces` answered "Parameter edges in feature … does not match its feature spec";
2. the feature validates its **whole parameter list** (eleven parameters, including `sampleSize` and
   `curveCount` as integers) — a partial payload is rejected parameter by parameter;
3. `defaultSurfaceScope` now maps to a `merge` argument (default false).

Measurement: 60 × 60 × 10 plate with a 20 × 20 hole; the fill makes **one sheet body of 400 mm²**,
exactly the hole.

**Surfaces are invisible to the ordinary tools.** `onshape_get_body_details` and `onshape_measure`
report solids only — after a successful fill both said "1 body, 32 000 mm³, no change". The patch had
to be counted with `qBodyType(qCreatedBy(makeId(fid), EntityType.BODY), BodyType.SHEET)` and `evArea`.
`qAllModifiableSolidBodies()` also skips sheets; `qEverything(EntityType.BODY)` sees them.

## Tool-by-tool tests — boundary surface (2026-12-13)

`onshape_boundary_surface`: PASS, after a payload that could never validate. The `featurespecs` dump
for `boundarySurface` settled it — the profile array is `BTParameterSpecArray-2600` and each item has
FIVE parameters, the last being **`uDirection`**; four parameters answer "does not match its feature
spec". Also: the condition default is `DEFAULT` (not `NONE`), the query filter is `null`, `uReference`
is an empty query list, and `asVersion` is not part of the spec.

Measured: 40 × 30 × 10 plate, the four edges of one side face (two horizontal as U, two vertical as V)
→ one sheet body of **400 mm²**. Profiles that do not cross regenerate in ERROR, which is the failure
mode to expect next time.

## Static analysis while the features bucket was blocked (2026-12-13)

With `features` answering 429 (`retry-after` ~79 000 s) but `featurespecs`, `bodydetails` and
`massproperties` still serving, the two remaining silent no-ops were diagnosed from the spec dump
instead of by trial:

**`rib`** — the check sent `thickness: 10` and `oppositeDirection`, but left
`ribExtrusionDirection` at its default `PARALLEL_TO_SKETCH_PLANE`. A line lying in the sketch plane
extruded parallel to that plane has zero width: the feature regenerates OK and adds nothing. The check
now sends `NORMAL_TO_SKETCH_PLANE` (plus `extendProfilesUpToPart`), which is the direction the UI
picks for a fin on a wall.

**`wrap`** — `defaultScope` was hardcoded `false` and `booleanScope` was never sent, so a REMOVE wrap
had **no target body**: accepted, nothing cut. The builder now sends `defaultScope: true` by default,
accepts `scope`/`boolean_scope`, and always writes `booleanScope` (the spec's nineteenth parameter).

Both are the "legal but does nothing" class, not payload errors — which is why the API reported
success in both cases.
