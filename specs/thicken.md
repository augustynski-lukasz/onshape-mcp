# `thicken`

| parameterId | type | enumName | default | options | notes |
| --- | --- | --- | --- | --- | --- |
| `operationType` | enum | `NewBodyOperationType` | NEW | NEW, ADD, REMOVE, INTERSECT | Result body operation type |
| `entities` | query | `` |  |  | Faces and surfaces to thicken |
| `midplane` | bool | `` | False |  | Mid plane |
| `thickness1` | quantity | `` | 0.005 |  | Thickness 1; conditional |
| `oppositeDirection` | bool | `` | False |  | Opposite direction; conditional |
| `thickness2` | quantity | `` | 0 |  | Thickness 2; conditional |
| `thickness` | quantity | `` | 0.005 |  | Thickness; conditional |
| `keepTools` | bool | `` | False |  | Keep tools |
| `defaultScope` | bool | `` | False |  | Merge with all; conditional |
| `booleanScope` | query | `` |  |  | Merge scope; conditional |

Generated from the Part Studio `featurespecs` endpoint; regenerate with `python3 scripts/feature-specs.py <dump.json>`.
