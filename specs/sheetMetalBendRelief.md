# `sheetMetalBendRelief`

| parameterId | type | enumName | default | options | notes |
| --- | --- | --- | --- | --- | --- |
| `bendRelief` | query | `` |  |  | Bend relief |
| `bendReliefStyle` | enum | `SMBendReliefStyle` | SIZED_OBROUND | SIZED_RECTANGLE, RECTANGLE, SIZED_OBROUND, OBROUND, TEAR | Bend relief type |
| `bendReliefDepthScale` | quantity | `` | 2 |  | Bend relief depth scale; conditional |
| `bendReliefWidthScale` | quantity | `` | 1.0625 |  | Bend relief width scale; conditional |
| `bendReliefDepth` | quantity | `` | 0.005 |  | Bend relief depth; conditional |
| `extendBendRelief` | bool | `` | False |  | Extend bend relief; conditional |

Generated from the Part Studio `featurespecs` endpoint; regenerate with `python3 scripts/feature-specs.py <dump.json>`.
