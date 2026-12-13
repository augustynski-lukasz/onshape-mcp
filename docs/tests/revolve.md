# `onshape_revolve` — PASS

Checked 2026-12-13 in its own document inside **Tests**.

| item | value |
| --- | --- |
| document | `7116fa9ab7c2f1b1fdda12fb` — *Test revolve* |
| workspace | `3546fffaadd120be03244b99` |
| part studio | `e96dae72a2cdcacd31bf9ccc` |
| url | https://cad.onshape.com/documents/7116fa9ab7c2f1b1fdda12fb/w/3546fffaadd120be03244b99 |

## What was built

One sketch on the Front plane holding two entities: a rectangle with corners (10, 0) and (30, 40),
plus a **construction line** from (0, 0) to (0, 40). `onshape_create_sketch` marks the line
`construction: true`; `onshape_revolve` finds the axis with
`qConstructionFilter(qCreatedBy(makeId(<sketch>), EntityType.EDGE), ConstructionObject.YES)`, so no
separate axis selection is needed.

Revolved 360° with `angle: 360`.

## Result

| | value |
| --- | --- |
| bodies | 1 |
| volume | **100 531 mm³** |
| expected tube π·(30² − 10²)·40 | **100 531 mm³** |
| bbox | 60 × 60 × 40 mm, z from 0 to 40 |

The bounding box confirms the shape is a tube and not a disc: 60 mm across, 40 tall, hollow from
r = 10 to r = 30.

## Notes

- The revolve takes its axis from the sketch, so a profile without a construction line cannot be
  revolved by this tool — the call would find no axis.
- `fullRevolve` stays false and `endBound: BLIND` with `angle: 360`; a partial revolve is the same
  call with a smaller angle.

## Re-run

```
cd scripts && ONSHAPE_MCP_RUN=/home/hermes/mcp/onshape-rest/run.sh python3 test-revolve.py
```
