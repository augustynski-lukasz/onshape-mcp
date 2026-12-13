# `onshape_fill` — PASS (after fixing a tool that had never run)

Checked 2026-12-13 in its own document inside **Tests**.

| item | value |
| --- | --- |
| document | `6c7f3a7ae05058c4f2000bf2` — *Test fill* |
| workspace | `fb529d7ca80d595f2dc59ec8` |
| part studio | `fc535c8a06a844029ffbe135` |
| url | https://cad.onshape.com/documents/6c7f3a7ae05058c4f2000bf2/w/fb529d7ca80d595f2dc59ec8 |

## What was built

A 60 × 60 × 10 plate, a 20 × 20 hole cut through it, then `onshape_fill` on the four edges of the
hole's top rim (`G0`).

## Result

| | value |
| --- | --- |
| solid bodies before / after | 1 / 1 |
| volume before / after | 32 000 / 32 000 mm³ |
| **sheet bodies created by the fill** | **1** |
| **patch area** | **400.0 mm²** = 20 × 20 |

The patch is real geometry, sized exactly to the hole.

## Three things this test corrected

1. **A fill item has three parameters, not two.** `continuity`, **`adjacentFaces`** and `entities`.
   Sending only `entities` + `continuity` is rejected with *"Parameter edges in feature … does not
   match its feature spec"*.
2. **The feature validates its whole parameter list.** After the item was fixed the API complained
   about `sampleSize`, then would have complained about the next one: fill needs `preselectedEntities`,
   `surfaceOperationType`, `edges`, `addGuides`, `guideEntities`, `constraintMode`, `sampleSize`,
   `showIsocurves`, `curveCount`, `defaultSurfaceScope`, `booleanSurfaceScope` — all eleven, in order.
3. **Surface bodies are invisible to `onshape_get_body_details` and `onshape_measure`.** Both report
   only solids, so a fill patch "does not exist" by those tools even when it does. The check has to go
   through FeatureScript:

   ```
   qBodyType(qCreatedBy(makeId("<fillFeatureId>"), EntityType.BODY), BodyType.SHEET)
   evArea(context, {"entities": <that query>})
   ```

   `qAllModifiableSolidBodies()` also misses sheets; `qEverything(EntityType.BODY)` sees them.

## Note on scope

`merge` is now an argument (`defaultSurfaceScope`, default **false**): false leaves a separate surface
body, true merges the patch into the solid it touches. Only the false case is measured here.

## Re-run

```
cd scripts && ONSHAPE_MCP_RUN=/home/hermes/mcp/onshape-rest/run.sh python3 test-fill.py
```
