# `wrap`

| parameterId | type | enumName | default | options | notes |
| --- | --- | --- | --- | --- | --- |
| `resultType` | enum | `WrapResultType` | SURFACE | SOLID, SURFACE, IMPRINT | Creation type |
| `operationType` | enum | `NewBodyOperationType` | NEW | NEW, ADD, REMOVE, INTERSECT | Result body operation type; conditional |
| `source` | query | `` |  |  | Tools |
| `destination` | query | `` |  |  | Target |
| `flipAlignment` | bool | `` | False |  | Flip alignment |
| `trim` | bool | `` | False |  | Trim to target; conditional |
| `customAnchors` | bool | `` | False |  | Specify anchor points |
| `sourceAnchor` | query | `` |  |  | Tools anchor point; conditional |
| `destinationAnchor` | query | `` |  |  | Target anchor point; conditional |
| `angle` | quantity | `` | 0 |  | Angle |
| `angleOppositeDirection` | bool | `` | False |  | Angle opposite direction |
| `uShift` | quantity | `` | 0 |  | U shift |
| `uShiftOppositeDirection` | bool | `` | False |  | U shift opposite direction |
| `vShift` | quantity | `` | 0 |  | V shift |
| `vShiftOppositeDirection` | bool | `` | False |  | V shift opposite direction |
| `thickness` | quantity | `` | 0.0025 |  | Thickness; conditional |
| `oppositeDirection` | bool | `` | False |  | Thickness opposite direction; conditional |
| `defaultScope` | bool | `` | False |  | Merge with all; conditional |
| `booleanScope` | query | `` |  |  | Merge scope; conditional |

Generated from the Part Studio `featurespecs` endpoint; regenerate with `python3 scripts/feature-specs.py <dump.json>`.
