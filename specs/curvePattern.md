# `curvePattern`

| parameterId | type | enumName | default | options | notes |
| --- | --- | --- | --- | --- | --- |
| `patternType` | enum | `PatternType` | PART | PART, FEATURE, FACE | Pattern type |
| `operationType` | enum | `NewBodyOperationType` | NEW | NEW, ADD, REMOVE, INTERSECT | Result body operation type; conditional |
| `entities` | query | `` |  |  | Entities to pattern; conditional |
| `faces` | query | `` |  |  | Faces to pattern; conditional |
| `instanceFunction` | FeatureList-703 | `` |  |  | Features to pattern; conditional |
| `edges` | query | `` |  |  | Path to pattern along |
| `spacingType` | enum | `CurvePatternSpacingType` | EQUAL | EQUAL, DISTANCE | Spacing type |
| `distance` | quantity | `` | 0.025 |  | Distance; conditional |
| `instanceCount` | quantity | `` | 2 |  | Instance count |
| `orientationType` | enum | `CurvePatternOrientationType` | DEFAULT | DEFAULT, LOCK_FACES, KEEP_ORIENTATION | Orientation |
| `lockedFaces` | query | `` |  |  | Faces to be normal to; conditional |
| `defaultScope` | bool | `` | False |  | Merge with all; conditional |
| `booleanScope` | query | `` |  |  | Merge scope; conditional |
| `fullFeaturePattern` | bool | `` | False |  | Reapply features; conditional |
| `skipInstances` | bool | `` | False |  | Skip instances |
| `skippedInstances` | Array-2600 | `` |  |  | Instances to skip; conditional |

Generated from the Part Studio `featurespecs` endpoint; regenerate with `python3 scripts/feature-specs.py <dump.json>`.
