# `sheetMetalLoft`

| parameterId | type | enumName | default | options | notes |
| --- | --- | --- | --- | --- | --- |
| `surfaceOperationType` | enum | `NewSurfaceOperationType` | NEW | NEW, ADD | Result body operation type |
| `profile1` | query | `` |  |  | Profile 1 |
| `profile2` | query | `` |  |  | Profile 2 |
| `matchConnections` | bool | `` | False |  | Connections |
| `connections` | Array-2600 | `` |  |  | Match connections; conditional |
| `chordalTolerance` | quantity | `` | 0.001 |  | Chordal tolerance |
| `booleanScope` | query | `` |  |  | Merge scope; conditional |
| `thickness` | quantity | `` | 0.0016 |  | Thickness; conditional |
| `oppositeDirection` | bool | `` | False |  | Opposite direction; conditional |
| `radius` | quantity | `` | 0.0023 |  | Bend radius; conditional |
| `flipDirectionUp` | bool | `` | False |  | Flip direction up; conditional |
| `bendCalculationType` | enum | `SMBendCalculationType` | K_FACTOR | K_FACTOR, BEND_ALLOWANCE, BEND_DEDUCTION | Bend calculation; conditional |
| `kFactor` | quantity | `` | 0.45 |  | Default bend K Factor; conditional |
| `kFactorRolled` | quantity | `` | 0.5 |  | Rolled K Factor; conditional |
| `minimalClearance` | quantity | `` | 2e-05 |  | Minimal gap; conditional |
| `defaultCornerStyle` | enum | `SMCornerStrategyType` | SIMPLE | SIZED_RECTANGLE, RECTANGLE, SIZED_ROUND, ROUND, CLOSED, SIMPLE | Corner relief type; conditional |
| `defaultCornerReliefScale` | quantity | `` | 1.5 |  | Corner relief scale; conditional |
| `defaultRoundReliefDiameter` | quantity | `` | 0.005 |  | Corner relief diameter; conditional |
| `defaultSquareReliefWidth` | quantity | `` | 0.005 |  | Corner relief width; conditional |
| `defaultBendReliefStyle` | enum | `SMBendStrategyType` | OBROUND | RECTANGLE, OBROUND, TEAR | Bend relief type; conditional |
| `defaultBendReliefDepthScale` | quantity | `` | 2 |  | Bend relief depth scale; conditional |
| `defaultBendReliefScale` | quantity | `` | 1.0625 |  | Bend relief width scale; conditional |

Generated from the Part Studio `featurespecs` endpoint; regenerate with `python3 scripts/feature-specs.py <dump.json>`.
