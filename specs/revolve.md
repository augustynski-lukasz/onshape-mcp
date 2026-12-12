# `revolve`

| parameterId | type | enumName | default | options | notes |
| --- | --- | --- | --- | --- | --- |
| `bodyType` | enum | `ExtendedToolBodyType` | SOLID | SOLID, SURFACE, THIN | Creation type |
| `operationType` | enum | `NewBodyOperationType` | NEW | NEW, ADD, REMOVE, INTERSECT | Result body operation type; conditional |
| `surfaceOperationType` | enum | `NewSurfaceOperationType` | NEW | NEW, ADD | Result body operation type; conditional |
| `entities` | query | `` |  |  | Faces and sketch regions to revolve; conditional |
| `surfaceEntities` | query | `` |  |  | Edges and sketch curves to revolve; conditional |
| `wallShape` | query | `` |  |  | Faces and sketch regions to revolve; conditional |
| `midplane` | bool | `` | False |  | Mid plane; conditional |
| `thickness1` | quantity | `` | 0.005 |  | Thickness 1; conditional |
| `flipWall` | bool | `` | False |  | Flip wall; conditional |
| `thickness2` | quantity | `` | 0 |  | Thickness 2; conditional |
| `thickness` | quantity | `` | 0.005 |  | Thickness; conditional |
| `axis` | query | `` |  |  | Revolve axis |
| `fullRevolve` | bool | `` | True |  | Full revolve |
| `endBound` | enum | `RevolveBoundingType` | BLIND | BLIND, UP_TO_NEXT, UP_TO_SURFACE, UP_TO_BODY, UP_TO_VERTEX | End type; conditional |
| `oppositeDirection` | bool | `` | False |  | Opposite direction; conditional |
| `angle` | quantity | `` | 30 |  | Revolve angle; conditional |
| `symmetric` | bool | `` | False |  | Symmetric; conditional |
| `endBoundEntityFace` | query | `` |  |  | Up to face; conditional |
| `endBoundEntityBody` | query | `` |  |  | Up to surface or part; conditional |
| `endBoundEntityVertex` | query | `` |  |  | Up to vertex or mate connector; conditional |
| `endBoundHasOffset` | bool | `` | False |  | Offset; conditional |
| `endBoundOffset` | quantity | `` | 0 |  | Offset; conditional |
| `endBoundOffsetFlip` | bool | `` | False |  | Flip offset; conditional |
| `hasStartBound` | bool | `` | False |  | Second end position; conditional |
| `startBound` | enum | `RevolveBoundingType` | BLIND | BLIND, UP_TO_NEXT, UP_TO_SURFACE, UP_TO_BODY, UP_TO_VERTEX | Start type; conditional |
| `angleBack` | quantity | `` | 330 |  | Start angle; conditional |
| `startOppositeDirection` | bool | `` | False |  | Opposite direction; conditional |
| `startBoundEntityFace` | query | `` |  |  | Up to face; conditional |
| `startBoundEntityBody` | query | `` |  |  | Up to surface or part; conditional |
| `startBoundEntityVertex` | query | `` |  |  | Up to vertex or mate connector; conditional |
| `startBoundHasOffset` | bool | `` | False |  | Start offset; conditional |
| `startBoundOffset` | quantity | `` | 0 |  | Start offset; conditional |
| `startBoundOffsetFlip` | bool | `` | False |  | Flip offset; conditional |
| `defaultScope` | bool | `` | False |  | Merge with all; conditional |
| `booleanScope` | query | `` |  |  | Merge scope; conditional |
| `defaultSurfaceScope` | bool | `` | True |  | Merge with all; conditional |
| `booleanSurfaceScope` | query | `` |  |  | Merge scope; conditional |

Generated from the Part Studio `featurespecs` endpoint; regenerate with `python3 scripts/feature-specs.py <dump.json>`.
