# `sheetMetalCorner`

| parameterId | type | default | options | notes |
| --- | --- | --- | --- | --- |
| `corner` | query |  |  | Corner |
| `cornerStyle` | enum | SIZED_RECTANGLE | SIZED_RECTANGLE, RECTANGLE, SIZED_ROUND, ROUND, CLOSED, SIMPLE | Corner relief type |
| `cornerReliefScale` | quantity | 1.5 |  | Corner relief scale; conditional |
| `roundReliefDiameter` | quantity | 0.005 |  | Corner relief diameter; conditional |
| `squareReliefWidth` | quantity | 0.005 |  | Corner relief width; conditional |

Generated from the Part Studio `featurespecs` endpoint; regenerate with `python3 scripts/feature-specs.py <dump.json>`.
