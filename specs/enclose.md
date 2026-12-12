# `enclose`

| parameterId | type | enumName | default | options | notes |
| --- | --- | --- | --- | --- | --- |
| `operationType` | enum | `NewBodyOperationType` | NEW | NEW, ADD, REMOVE, INTERSECT | Result body operation type |
| `entities` | query | `` |  |  | Entities |
| `defaultScope` | bool | `` | False |  | Merge with all; conditional |
| `booleanScope` | query | `` |  |  | Merge scope; conditional |
| `keepTools` | bool | `` | False |  | Keep tools |

Generated from the Part Studio `featurespecs` endpoint; regenerate with `python3 scripts/feature-specs.py <dump.json>`.
