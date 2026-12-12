# `extrude`

| parameterId | type | enumName | default | options | notes |
| --- | --- | --- | --- | --- | --- |
| `domain` | enum | `OperationDomain` | MODEL | MODEL, FLAT | domain |
| `bodyType` | enum | `ExtendedToolBodyType` | SOLID | SOLID, SURFACE, THIN | Creation type; conditional |
| `operationType` | enum | `NewBodyOperationType` | NEW | NEW, ADD, REMOVE, INTERSECT | Result body operation type; conditional |
| `surfaceOperationType` | enum | `NewSurfaceOperationType` | NEW | NEW, ADD | Result body operation type; conditional |
| `flatOperationType` | enum | `FlatOperationType` | REMOVE | ADD, REMOVE | Creation type; conditional |
| `entities` | query | `` |  |  | Faces and sketch regions to extrude; conditional |
| `surfaceEntities` | query | `` |  |  | Sketch curves to extrude; conditional |
| `wallShape` | query | `` |  |  | Faces and sketch regions to extrude; conditional |
| `midplane` | bool | `` | False |  | Mid plane; conditional |
| `thickness1` | quantity | `` | 0.005 |  | Thickness 1; conditional |
| `flipWall` | bool | `` | False |  | Flip wall; conditional |
| `thickness2` | quantity | `` | 0 |  | Thickness 2; conditional |
| `thickness` | quantity | `` | 0.005 |  | Thickness; conditional |
| `endBound` | enum | `BoundingType` | BLIND | BLIND, UP_TO_NEXT, UP_TO_SURFACE, UP_TO_BODY, UP_TO_VERTEX, THROUGH_ALL | End type; conditional |
| `oppositeDirection` | bool | `` | False |  | Opposite direction; conditional |
| `depth` | quantity | `` | 0.025 |  | Depth; conditional |
| `endBoundEntityFace` | query | `` |  |  | Up to face; conditional |
| `endBoundEntityBody` | query | `` |  |  | Up to surface or part; conditional |
| `endBoundEntityVertex` | query | `` |  |  | Up to vertex or mate connector; conditional |
| `hasOffset` | bool | `` | False |  | Offset distance; conditional |
| `offsetDistance` | quantity | `` | 0.025 |  | Offset distance; conditional |
| `offsetOppositeDirection` | bool | `` | False |  | Opposite direction; conditional |
| `hasExtrudeDirection` | bool | `` | False |  | Direction; conditional |
| `extrudeDirection` | query | `` |  |  | Extrude direction; conditional |
| `startOffset` | bool | `` | False |  | Starting offset; conditional |
| `startOffsetBound` | enum | `StartOffsetType` | BLIND | BLIND, ENTITY | Starting offset bound; conditional |
| `startOffsetDistance` | quantity | `` | 0.025 |  | Depth; conditional |
| `startOffsetOppositeDirection` | bool | `` | False |  | Opposite direction; conditional |
| `startOffsetEntity` | query | `` |  |  | Entity; conditional |
| `symmetric` | bool | `` | False |  | Symmetric; conditional |
| `hasDraft` | bool | `` | False |  | Draft; conditional |
| `draftAngle` | quantity | `` | 3 |  | Draft angle; conditional |
| `draftPullDirection` | bool | `` | False |  | Opposite direction; conditional |
| `hasSecondDirection` | bool | `` | False |  | Second end position; conditional |
| `secondDirectionBound` | enum | `BoundingType` | BLIND | BLIND, UP_TO_NEXT, UP_TO_SURFACE, UP_TO_BODY, UP_TO_VERTEX, THROUGH_ALL | End type; conditional |
| `secondDirectionOppositeDirection` | bool | `` | True |  | Opposite direction; conditional |
| `secondDirectionDepth` | quantity | `` | 0.025 |  | Depth; conditional |
| `secondDirectionBoundEntityFace` | query | `` |  |  | Up to face; conditional |
| `secondDirectionBoundEntityBody` | query | `` |  |  | Up to surface or part; conditional |
| `secondDirectionBoundEntityVertex` | query | `` |  |  | Up to vertex or mate connector; conditional |
| `hasSecondDirectionOffset` | bool | `` | False |  | Offset distance; conditional |
| `secondDirectionOffsetDistance` | quantity | `` | 0.025 |  | Offset distance; conditional |
| `secondDirectionOffsetOppositeDirection` | bool | `` | False |  | Opposite direction; conditional |
| `hasSecondDirectionDraft` | bool | `` | False |  | Draft; conditional |
| `secondDirectionDraftAngle` | quantity | `` | 3 |  | Draft angle; conditional |
| `secondDirectionDraftPullDirection` | bool | `` | False |  | Opposite direction; conditional |
| `defaultScope` | bool | `` | False |  | Merge with all; conditional |
| `booleanScope` | query | `` |  |  | Merge scope; conditional |
| `defaultSurfaceScope` | bool | `` | True |  | Merge with all; conditional |
| `booleanSurfaceScope` | query | `` |  |  | Merge scope; conditional |

Generated from the Part Studio `featurespecs` endpoint; regenerate with `python3 scripts/feature-specs.py <dump.json>`.
