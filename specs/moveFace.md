# `moveFace`

| parameterId | type | enumName | default | options | notes |
| --- | --- | --- | --- | --- | --- |
| `outputType` | enum | `MoveFaceOutputType` | MOVE | MOVE, CREATE | Creation type |
| `moveFaces` | query | `` |  |  | Faces to move; conditional |
| `surfacesAndFaces` | query | `` |  |  | Faces, surfaces, and sketch regions to offset; conditional |
| `moveFaceType` | enum | `MoveFaceType` | OFFSET | OFFSET, TRANSLATE, ROTATE | Move face type |
| `direction` | query | `` |  |  | Direction; conditional |
| `axis` | query | `` |  |  | Axis; conditional |
| `limitType` | enum | `MoveFaceBoundingType` | BLIND | BLIND, UP_TO_ENTITY | End type; conditional |
| `translationDistance` | quantity | `` | 0.005 |  | Distance; conditional |
| `angle` | quantity | `` | 0 |  | Rotation angle; conditional |
| `offsetDistance` | quantity | `` | 0.005 |  | Distance; conditional |
| `oppositeDirection` | bool | `` | False |  | Opposite direction; conditional |
| `limitEntity` | query | `` |  |  | Up to entity; conditional |
| `limitQuery` | query | `` |  |  | Up to entity; conditional |
| `hasOffset` | bool | `` | False |  | Offset distance; conditional |
| `offset` | quantity | `` | 0 |  | Offset; conditional |
| `oppositeOffsetDirection` | bool | `` | True |  | Opposite offset direction; conditional |
| `reFillet` | bool | `` | True |  | Reapply fillet; conditional |

Generated from the Part Studio `featurespecs` endpoint; regenerate with `python3 scripts/feature-specs.py <dump.json>`.
