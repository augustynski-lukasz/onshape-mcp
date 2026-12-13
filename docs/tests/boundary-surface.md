# `onshape_boundary_surface` — PASS (after a payload that could never validate)

Checked 2026-12-13 in its own document inside **Tests**.

| item | value |
| --- | --- |
| document | `7813dcf7753b03914ebd1964` — *Test boundary surface* |
| workspace | `7e5c2a58c4f3b2beed0683b3` |
| part studio | `4b3fa68b1431764e5f5e2a76` |
| url | https://cad.onshape.com/documents/7813dcf7753b03914ebd1964/w/7e5c2a58c4f3b2beed0683b3 |

## What was built

A 40 × 30 × 10 plate. The four edges of its y = 0 side face became the boundary: the two **horizontal**
edges as U profiles, the two **vertical** ones as V profiles. The patch has to be that face, so the
answer is 40 × 10 = **400 mm²**.

## Result

| | value |
| --- | --- |
| sheet bodies | **1** |
| patch area | **400.0 mm²** |
| solid bodies | unchanged (the patch is a separate surface) |

## Four things the spec dump settled

The tool had never produced geometry because its payload could not validate. Comparing a real document
with the `featurespecs` dump (`BTParameterSpecArray-2600` for both profile arrays) showed:

1. **A profile item has FIVE parameters**: `uProfileEntities`, `uCondition`, `uMagnitude`,
   `uReference` and **`uDirection`**. Four of them are rejected as
   *"Parameter uProfilesArray in feature … does not match its feature spec"*.
2. **The condition default is `DEFAULT`**, not `NONE` (`BSurfEndDerivativeType`).
3. **The item's query filter is `null`**, not an edge filter — the default payload carries
   `"filter": null`, and `uReference` is an **empty** query list rather than one empty query.
4. **`asVersion` is not part of the spec** for this feature even though an older document stores it;
   sending it is not needed.

The tool's `condition` argument now offers `default` instead of `none`.

## Geometry rule

The surface regenerated in **ERROR** the first time the ids were passed: the U and V profiles must
actually cross at their ends. Two horizontal edges plus two vertical edges of the same face work; two
edges of the same direction do not.

## Limitation of this test (found in review)

The patch is **coincident with an existing side face** — the four boundaries are the edges of a face the
plate already had. That proves the payload validates and the feature computes an area, but it does not
show the tool building something the model did not have.

A stronger test is prepared: `scripts/test-boundary-bridge.py` — two 40 × 30 plates 35 mm apart with
nothing between them, the boundary surface spanning the two facing edges (U) with two free-standing
sketch lines as rails (V), which must produce a **40 × 35 = 1 400 mm²** wall. It is blocked on the
features rate limit (`retry-after` ≈ 79 000 s on 2026-12-13) and runs as soon as the window resets.

## Not exercised

`normal_to_profile`, `tangent_to_profile`, `match_tangent`, `match_curvature` conditions and the
`magnitude`/`reference` arguments; `op: ADD`.

## Re-run

```
cd scripts && ONSHAPE_MCP_RUN=/home/hermes/mcp/onshape-rest/run.sh python3 test-boundary-surface.py
```
