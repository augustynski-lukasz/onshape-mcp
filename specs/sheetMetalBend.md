# `sheetMetalBend`

| parameterId | type | enumName | default | options | notes |
| --- | --- | --- | --- | --- | --- |
| `bendReference` | query | `` |  |  | Bend line |
| `holdOtherSide` | bool | `` | False |  | Hold opposite side |
| `face` | query | `` |  |  | Sheet metal face to bend |
| `bendAlignment` | enum | `BendAlignment` | BEND_LINE | BEND_LINE, HELD_EDGE, BENT_EDGE, BENT_INSIDE, BENT_OUTSIDE, BENT_MIDPLANE | Bend alignment |
| `angleControlType` | enum | `BendAngleControlType` | BEND_ANGLE | BEND_ANGLE, ALIGN_GEOMETRY, ANGLE_FROM_DIRECTION | Angle control type |
| `oppositeAngle` | bool | `` | False |  | Opposite angle |
| `bendAngle` | quantity | `` | 90 |  | Bend angle; conditional |
| `parallelEntity` | query | `` |  |  | Parallel to; conditional |
| `directionEntity` | query | `` |  |  | Direction; conditional |
| `angleFromDirection` | quantity | `` | 90 |  | Angle; conditional |
| `oppositeAngleFromDirection` | bool | `` | False |  | Opposite direction angle; conditional |
| `useDefaultRadius` | bool | `` | True |  | Use model bend radius |
| `bendRadius` | quantity | `` | 0.0023 |  | Bend radius; conditional |
| `useDefaultKFactor` | bool | `` | True |  | Use model K Factor |
| `kFactor` | quantity | `` | 0.45 |  | K Factor; conditional |

Generated from the Part Studio `featurespecs` endpoint; regenerate with `python3 scripts/feature-specs.py <dump.json>`.
