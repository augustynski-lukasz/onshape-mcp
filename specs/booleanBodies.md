# `booleanBodies`

| parameterId | type | enumName | default | options | notes |
| --- | --- | --- | --- | --- | --- |
| `operationType` | enum | `BooleanOperationType` | UNION | UNION, SUBTRACTION, INTERSECTION | Operation type |
| `tools` | query | `` |  |  | Tools |
| `targets` | query | `` |  |  | Targets; conditional |
| `offset` | bool | `` | False |  | Offset; conditional |
| `offsetAll` | bool | `` | False |  | Offset all; conditional |
| `entitiesToOffset` | query | `` |  |  | Faces to offset; conditional |
| `offsetDistance` | quantity | `` | 0.005 |  | Offset distance; conditional |
| `oppositeDirection` | bool | `` | False |  | Opposite direction; conditional |
| `reFillet` | bool | `` | False |  | Reapply fillet; conditional |
| `keepTools` | bool | `` | False |  | Keep tools |

Generated from the Part Studio `featurespecs` endpoint; regenerate with `python3 scripts/feature-specs.py <dump.json>`.
