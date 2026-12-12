# `draft`

| parameterId | type | enumName | default | options | notes |
| --- | --- | --- | --- | --- | --- |
| `draftFeatureType` | enum | `DraftFeatureType` | NEUTRAL_PLANE | NEUTRAL_PLANE, PARTING_LINE | Draft type |
| `neutralPlane` | query | `` |  |  | Neutral plane; conditional |
| `draftFaces` | query | `` |  |  | Entities to draft; conditional |
| `pullDirectionEntity` | query | `` |  |  | Pull direction; conditional |
| `partingEdges` | query | `` |  |  | Parting edges; conditional |
| `hintFaces` | query | `` |  |  | hintFaces; conditional |
| `partingLineSides` | enum | `PartingLineSides` | ONE_SIDED | ONE_SIDED, SYMMETRIC, TWO_SIDED | Sides; conditional |
| `alongPull` | bool | `` | True |  | Switch face; conditional |
| `angle` | quantity | `` | 3 |  | Draft angle |
| `pullDirection` | bool | `` | False |  | Opposite direction |
| `secondAngle` | quantity | `` | 3 |  | Second draft angle; conditional |
| `secondPullDirection` | bool | `` | True |  | Opposite direction; conditional |
| `tangentPropagation` | bool | `` | True |  | Tangent propagation; conditional |
| `referenceEdgePropagation` | bool | `` | True |  | Parting line propagation; conditional |
| `reFillet` | bool | `` | False |  | Reapply fillet |

Generated from the Part Studio `featurespecs` endpoint; regenerate with `python3 scripts/feature-specs.py <dump.json>`.
