# `onshape_chamfer` — PASS

Checked 2026-12-13 in its own document inside **Tests**.

| item | value |
| --- | --- |
| document | `bb23b783e8feddbfb8becb2d` — *Test chamfer* |
| workspace | `3c81644f6162d2b4e70e3d90` |
| part studio | `235bc8de387170479de1a7d1` |
| url | https://cad.onshape.com/documents/bb23b783e8feddbfb8becb2d/w/3c81644f6162d2b4e70e3d90 |

## What was built

A 40 × 40 × 40 box, then `onshape_chamfer` with `edges: [<one vertical edge>]`, `width: 5`,
type `EQUAL_OFFSETS` (the default).

The edge was picked from `onshape_get_body_details`: the body does carry all twelve edges under
`edges[].geometry.startPoint/endPoint`, so the vertical edge at (+x, +y) is the one whose start and
end share x and y and differ in z by 40 mm.

## Result

| | value |
| --- | --- |
| volume before | 64 000 mm³ |
| volume after | **63 500 mm³** |
| removed | **500 mm³** = 5²/2 × 40 |
| feature status | `F65t4zXuV2V8JGO_1` created |

Exact to the cubic millimetre, so the bevel is real.

## Two things this test corrected

1. **The selection parameter is `edges`, not `edge_ids`.** The first call answered
   `No selection: pass edges, query, feature, all, or circular.` — the tool's signature differs from
   the other feature tools, which take `<thing>_ids`.
2. **A 1 % tolerance can hide a tool that never ran.** The first run compared the unchanged
   64 000 mm³ against 63 500 mm³, which is inside 1 %, and printed PASS while no chamfer existed. The
   criterion is now *feature id present and volume within 1 mm³ of the analytic answer*.

## Not exercised yet

`TWO_OFFSETS`, `OFFSET_ANGLE`, `width_variable`, `query`/`feature`/`all`/`circular` selection modes.

## Re-run

```
cd scripts && ONSHAPE_MCP_RUN=/home/hermes/mcp/onshape-rest/run.sh python3 test-chamfer.py
```
