# `cPlane`

| parameterId | type | enumName | default | options | notes |
| --- | --- | --- | --- | --- | --- |
| `entities` | query | `` |  |  | Entities |
| `cplaneType` | enum | `CPlaneType` | OFFSET | OFFSET, PLANE_POINT, LINE_ANGLE, LINE_POINT, THREE_POINT, MID_PLANE, CURVE_POINT, TANGENT_PLANE | Plane type |
| `offset` | quantity | `` | 0.025 |  | Offset distance; conditional |
| `angle` | quantity | `` | 0 |  | Angle; conditional |
| `oppositeDirection` | bool | `` | False |  | Opposite direction; conditional |
| `flipAlignment` | bool | `` | False |  | Flip alignment; conditional |
| `flipNormal` | bool | `` | False |  | Flip normal |
| `width` | quantity | `` | 0.15 |  | Starting width |
| `height` | quantity | `` | 0.15 |  | Starting height |

Generated from the Part Studio `featurespecs` endpoint; regenerate with `python3 scripts/feature-specs.py <dump.json>`.
