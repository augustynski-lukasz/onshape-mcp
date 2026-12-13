# `onshape_thicken` — PASS (after a real bug)

Checked 2026-12-13 in its own document inside **Tests**.

| item | value |
| --- | --- |
| document | `7d3ca46d1c38589d31e7fd6c` — *Test thicken* |
| workspace | `e765045f4c1747215283a6b2` |
| part studio | `52eb9ebd1e5dc7d4de49dd6c` |
| url | https://cad.onshape.com/documents/7d3ca46d1c38589d31e7fd6c/w/e765045f4c1747215283a6b2 |

## What was built

A 60 × 40 rectangle on the Top plane, then `onshape_thicken` on that sketch region at 2 mm.

## Result

| | value |
| --- | --- |
| bodies before | 0 (a sketch is not a body) |
| volume after | **4 800 mm³** |
| expected | 60 × 40 × 2 = **4 800 mm³** |
| bodies after | 1 |

## The bug this exposed

On the first run the tool answered `ok: true` with no `featureId` and the Part Studio stayed empty.
The raw error behind it:

```
HTTP 400 — Could not resolve type id 'BTMFeature-134' as a subtype of
com.belmonttech.serialize.bsedit.export.BTFeatureDefinitionCall
```

`buildThicken` posted a **bare `BTMFeature-134`** instead of the `BTFeatureDefinitionCall-1406`
envelope every other feature uses. A code comment claimed the envelope was "rejected for this feature
type" — it was the opposite. Rebuilt with `featureCall(...)`; the first properly wrapped call produced
4 800 mm³.

This is exactly the class of failure the per-tool reports exist to catch: the tool always returned a
successful-looking result and never created geometry.

## Not exercised yet

- `midplane: true` (surface centred on the sketch plane) — would need a second, offset sketch in the
  same document, and a second thicken on the same region would overlap the first body.
- `opposite: true`, `thickness_variable`, `op: ADD/REMOVE/INTERSECT`.

## Re-run

```
cd scripts && ONSHAPE_MCP_RUN=/home/hermes/mcp/onshape-rest/run.sh python3 test-thicken.py
```
