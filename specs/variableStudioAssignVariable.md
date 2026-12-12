# `variableStudioAssignVariable`

| parameterId | type | enumName | default | options | notes |
| --- | --- | --- | --- | --- | --- |
| `variableType` | enum | `VariableType` | LENGTH | LENGTH, ANGLE, NUMBER, ANY | Variable type |
| `name` | String-175 | `` |  |  | Name |
| `lengthValue` | quantity | `` | 0 |  | Value; conditional |
| `angleValue` | quantity | `` | 0 |  | Value; conditional |
| `numberValue` | quantity | `` | 0 |  | Value; conditional |
| `anyValue` | quantity | `` | 0 |  | Value; conditional |
| `description` | String-175 | `` |  |  | Description; conditional |

Generated from the Part Studio `featurespecs` endpoint; regenerate with `python3 scripts/feature-specs.py <dump.json>`.
