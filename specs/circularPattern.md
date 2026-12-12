# `circularPattern`

| parameterId | type | enumName | default | options | notes |
| --- | --- | --- | --- | --- | --- |
| `patternType` | enum | `PatternType` | PART | PART, FEATURE, FACE | Pattern type |
| `operationType` | enum | `NewBodyOperationType` | NEW | NEW, ADD, REMOVE, INTERSECT | Result body operation type; conditional |
| `entities` | query | `` |  |  | Entities to pattern; conditional |
| `faces` | query | `` |  |  | Faces to pattern; conditional |
| `instanceFunction` | FeatureList-703 | `` |  |  | Features to pattern; conditional |
| `axis` | query | `` |  |  | Axis of pattern |
| `angle` | quantity | `` | 360 |  | Angle |
| `instanceCount` | quantity | `` | 4 |  | Instance count |
| `oppositeDirection` | bool | `` | False |  | Opposite direction |
| `equalSpace` | bool | `` | True |  | Equal spacing |
| `isCentered` | bool | `` | False |  | Centered |
| `defaultScope` | bool | `` | False |  | Merge with all; conditional |
| `booleanScope` | query | `` |  |  | Merge scope; conditional |
| `fullFeaturePattern` | bool | `` | False |  | Reapply features; conditional |
| `skipInstances` | bool | `` | False |  | Skip instances |
| `skippedInstances` | Array-2600 | `` |  |  | Instances to skip; conditional |

Generated from the Part Studio `featurespecs` endpoint; regenerate with `python3 scripts/feature-specs.py <dump.json>`.
