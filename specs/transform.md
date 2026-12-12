# `transform`

| parameterId | type | enumName | default | options | notes |
| --- | --- | --- | --- | --- | --- |
| `entities` | query | `` |  |  | Entities to transform or copy |
| `transformType` | enum | `TransformType` | TRANSLATION_ENTITY | TRANSLATION_ENTITY, TRANSLATION_DISTANCE, TRANSLATION_3D, TRANSFORM_MATE_CONNECTORS, ROTATION, COPY, SCALE_UNIFORMLY | Transform type |
| `oppositeDirectionEntity` | bool | `` | False |  | Opposite direction; conditional |
| `transformLine` | query | `` |  |  | Line or points; conditional |
| `transformAxis` | query | `` |  |  | Axis; conditional |
| `transformDirection` | query | `` |  |  | Direction; conditional |
| `distance` | quantity | `` | 0.025 |  | Distance; conditional |
| `uniform` | bool | `` | True |  | Scale uniformly; conditional |
| `scale` | quantity | `` | 1 |  | Scale; conditional |
| `scaleX` | quantity | `` | 1 |  | X scale; conditional |
| `scaleY` | quantity | `` | 1 |  | Y scale; conditional |
| `scaleZ` | quantity | `` | 1 |  | Z scale; conditional |
| `baseConnector` | query | `` |  |  | From mate connector; conditional |
| `destinationConnector` | query | `` |  |  | To mate connector; conditional |
| `oppositeDirectionMateAxis` | bool | `` | False |  | Flip primary axis; conditional |
| `secondaryAxisType` | enum | `MateConnectorAxisType` | PLUS_X | PLUS_X, PLUS_Y, MINUS_X, MINUS_Y | Reorient secondary axis; conditional |
| `angle` | quantity | `` | 30 |  | Angle; conditional |
| `oppositeDirection` | bool | `` | False |  | Opposite direction; conditional |
| `dx` | quantity | `` | 0 |  | X translation; conditional |
| `dy` | quantity | `` | 0 |  | Y translation; conditional |
| `dz` | quantity | `` | 0 |  | Z translation; conditional |
| `scalePoint` | query | `` |  |  | Point or mate connector; conditional |
| `makeCopy` | bool | `` | False |  | Copy part; conditional |

Generated from the Part Studio `featurespecs` endpoint; regenerate with `python3 scripts/feature-specs.py <dump.json>`.
