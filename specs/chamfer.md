# `chamfer`

| parameterId | type | enumName | default | options | notes |
| --- | --- | --- | --- | --- | --- |
| `entities` | query | `` |  |  | Entities to chamfer |
| `chamferMethod` | enum | `ChamferMethod` | FACE_OFFSET | FACE_OFFSET, APEX_RANGE | Measurement |
| `chamferType` | enum | `ChamferType` | EQUAL_OFFSETS | EQUAL_OFFSETS, TWO_OFFSETS, OFFSET_ANGLE | Chamfer type; conditional |
| `width` | quantity | `` | 0.005 |  | Distance; conditional |
| `width1` | quantity | `` | 0.005 |  | Distance 1; conditional |
| `oppositeDirection` | bool | `` | False |  | Opposite direction; conditional |
| `width2` | quantity | `` | 0.005 |  | Distance 2; conditional |
| `angle` | quantity | `` | 45 |  | Angle; conditional |
| `directionOverrides` | query | `` |  |  | Direction overrides; conditional |
| `tangentPropagation` | bool | `` | True |  | Tangent propagation |

Generated from the Part Studio `featurespecs` endpoint; regenerate with `python3 scripts/feature-specs.py <dump.json>`.
