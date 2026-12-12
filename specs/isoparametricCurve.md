# `isoparametricCurve`

| parameterId | type | enumName | default | options | notes |
| --- | --- | --- | --- | --- | --- |
| `face` | query | `` |  |  | Select face |
| `directionType` | enum | `DirectionType` | U_DIRECTION | U_DIRECTION, V_DIRECTION | Direction |
| `equalSpacing` | bool | `` | False |  | Equal spacing |
| `nCurves` | quantity | `` | 10 |  | Instance count; conditional |
| `uvParamList` | Array-2600 | `` |  |  | Position; conditional |

Generated from the Part Studio `featurespecs` endpoint; regenerate with `python3 scripts/feature-specs.py <dump.json>`.
