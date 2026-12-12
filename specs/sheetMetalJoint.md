# `sheetMetalJoint`

| parameterId | type | enumName | default | options | notes |
| --- | --- | --- | --- | --- | --- |
| `entity` | query | `` |  |  | Joint |
| `jointType` | enum | `SMJointType` | BEND | BEND, RIP, TANGENT | Joint type |
| `useDefaultRadius` | bool | `` | True |  | Use model bend radius; conditional |
| `radius` | quantity | `` | 0.0023 |  | Bend radius; conditional |
| `useDefaultKFactor` | bool | `` | True |  | Use model K Factor; conditional |
| `bendCalculationType` | enum | `SMBendCalculationType` | K_FACTOR | K_FACTOR, BEND_ALLOWANCE, BEND_DEDUCTION | Bend calculation; conditional |
| `kFactor` | quantity | `` | 0.45 |  | K Factor; conditional |
| `bendAllowance` | quantity | `` | 0.025 |  | Bend allowance; conditional |
| `bendDeduction` | quantity | `` | 0.025 |  | Bend deduction; conditional |
| `hasStyle` | bool | `` | True |  | Has style; conditional |
| `jointStyle` | enum | `SMJointStyle` | EDGE | EDGE, BUTT, BUTT2 | Joint style; conditional |

Generated from the Part Studio `featurespecs` endpoint; regenerate with `python3 scripts/feature-specs.py <dump.json>`.
