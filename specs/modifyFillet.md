# `modifyFillet`

| parameterId | type | enumName | default | options | notes |
| --- | --- | --- | --- | --- | --- |
| `faces` | query | `` |  |  | Fillet faces to modify |
| `modifyFilletType` | enum | `ModifyFilletType` | CHANGE_RADIUS | CHANGE_RADIUS, REMOVE_FILLET | Modification type |
| `radius` | quantity | `` | 0.005 |  | Fillet radius; conditional |
| `reFillet` | bool | `` | True |  | Reapply fillet; conditional |

Generated from the Part Studio `featurespecs` endpoint; regenerate with `python3 scripts/feature-specs.py <dump.json>`.
