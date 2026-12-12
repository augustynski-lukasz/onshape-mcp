# `mirror`

| parameterId | type | enumName | default | options | notes |
| --- | --- | --- | --- | --- | --- |
| `patternType` | enum | `MirrorType` | PART | PART, FEATURE, FACE | Mirror type |
| `operationType` | enum | `NewBodyOperationType` | NEW | NEW, ADD, REMOVE, INTERSECT | Result body operation type; conditional |
| `entities` | query | `` |  |  | Entities to mirror; conditional |
| `faces` | query | `` |  |  | Faces to mirror; conditional |
| `instanceFunction` | FeatureList-703 | `` |  |  | Features to mirror; conditional |
| `mirrorPlane` | query | `` |  |  | Mirror plane |
| `defaultScope` | bool | `` | False |  | Merge with all; conditional |
| `booleanScope` | query | `` |  |  | Merge scope; conditional |
| `fullFeaturePattern` | bool | `` | False |  | Reapply features; conditional |

Generated from the Part Studio `featurespecs` endpoint; regenerate with `python3 scripts/feature-specs.py <dump.json>`.
