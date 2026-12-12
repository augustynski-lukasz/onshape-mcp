# `sweep`

| parameterId | type | enumName | default | options | notes |
| --- | --- | --- | --- | --- | --- |
| `bodyType` | enum | `ExtendedToolBodyType` | SOLID | SOLID, SURFACE, THIN | Creation type |
| `operationType` | enum | `NewBodyOperationType` | NEW | NEW, ADD, REMOVE, INTERSECT | Result body operation type; conditional |
| `surfaceOperationType` | enum | `NewSurfaceOperationType` | NEW | NEW, ADD | Result body operation type; conditional |
| `profiles` | query | `` |  |  | Faces and sketch regions to sweep; conditional |
| `surfaceProfiles` | query | `` |  |  | Edges and sketch curves to sweep; conditional |
| `wallShape` | query | `` |  |  | Faces and sketch regions to sweep; conditional |
| `midplane` | bool | `` | False |  | Mid plane; conditional |
| `thickness1` | quantity | `` | 0.005 |  | Thickness 1; conditional |
| `flipWall` | bool | `` | False |  | Flip wall; conditional |
| `thickness2` | quantity | `` | 0 |  | Thickness 2; conditional |
| `thickness` | quantity | `` | 0.005 |  | Thickness; conditional |
| `path` | query | `` |  |  | Sweep path |
| `pathOppositeDirection` | bool | `` | False |  | Opposite direction |
| `extendToFullPath` | bool | `` | False |  | Extend to full path |
| `profileControl` | enum | `ProfileControlMode` | NONE | NONE, KEEP_ORIENTATION, LOCK_FACES, LOCK_DIRECTION | Profile control |
| `lockFaces` | query | `` |  |  | Faces to lock; conditional |
| `lockDirectionQuery` | query | `` |  |  | Direction to lock; conditional |
| `hasTwist` | bool | `` | False |  | Twist; conditional |
| `twistType` | enum | `SweepTwistType` | TURNS | TURNS, ANGLE, PITCH | Twist type; conditional |
| `turns` | quantity | `` | 1 |  | Revolutions; conditional |
| `angle` | quantity | `` | 0 |  | Rotation angle; conditional |
| `pitch` | quantity | `` | 0.025 |  | Pitch length; conditional |
| `ccw` | bool | `` | False |  | Twist opposite direction; conditional |
| `hasScale` | bool | `` | False |  | Scale |
| `scaleFactor` | quantity | `` | 1 |  | Scale factor; conditional |
| `trimEnds` | bool | `` | True |  | Trim ends; conditional |
| `defaultScope` | bool | `` | False |  | Merge with all; conditional |
| `booleanScope` | query | `` |  |  | Merge scope; conditional |
| `defaultSurfaceScope` | bool | `` | True |  | Merge with all; conditional |
| `booleanSurfaceScope` | query | `` |  |  | Merge scope; conditional |

Generated from the Part Studio `featurespecs` endpoint; regenerate with `python3 scripts/feature-specs.py <dump.json>`.
