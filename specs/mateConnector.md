# `mateConnector`

| parameterId | type | enumName | default | options | notes |
| --- | --- | --- | --- | --- | --- |
| `originType` | enum | `OriginCreationType` | ON_ENTITY | ON_ENTITY, BETWEEN_ENTITIES | Origin type |
| `originQuery` | query | `` |  |  | Origin entity |
| `entityInferenceType` | enum | `EntityInferenceType` | PART_ORIGIN | PART_ORIGIN, POINT, CENTROID, CENTER, MID_POINT, TOP_AXIS_POINT, MID_AXIS_POINT, BOTTOM_AXIS_POINT, ORIGIN_X, ORIGIN_Y, ORIGIN_Z, LOOP_CENTER, VIRTUAL_SHARP | entityInferenceType |
| `secondaryOriginQuery` | query | `` |  |  | secondaryOriginQuery |
| `originAdditionalQuery` | query | `` |  |  | Between entity; conditional |
| `realign` | bool | `` | False |  | Realign |
| `primaryAxisQuery` | query | `` |  |  | Primary axis entity; conditional |
| `secondaryAxisQuery` | query | `` |  |  | Secondary axis entity; conditional |
| `transform` | bool | `` | False |  | Move |
| `translationX` | quantity | `` | 0 |  | X translation; conditional |
| `translationY` | quantity | `` | 0 |  | Y translation; conditional |
| `translationZ` | quantity | `` | 0 |  | Z translation; conditional |
| `rotationType` | enum | `RotationType` | ABOUT_Z | ABOUT_X, ABOUT_Y, ABOUT_Z | Rotation axis; conditional |
| `rotation` | quantity | `` | 0 |  | Rotation angle; conditional |
| `allowOwnerEntity` | bool | `` | True |  | Allow owner entity |
| `requireOwnerPart` | bool | `` | True |  | Owner entity; conditional |
| `ownerPart` | query | `` |  |  | Select owner entity; conditional |
| `attachmentOption` | enum | `AttachmentOption` | NONE | NONE, TO_OWNER, TO_SELECTION | Attachment; conditional |
| `attachTo` | query | `` |  |  | Attach to; conditional |
| `specifyNormal` | bool | `` | False |  | Specify normal |
| `nx` | quantity | `` | 0 |  | Normal x; conditional |
| `ny` | quantity | `` | 0 |  | Normal y; conditional |
| `nz` | quantity | `` | 0 |  | Normal z; conditional |
| `flipPrimary` | bool | `` | False |  | Flip primary axis |
| `secondaryAxisType` | enum | `MateConnectorAxisType` | PLUS_X | PLUS_X, PLUS_Y, MINUS_X, MINUS_Y | Reorient secondary axis |
| `isForSubFeature` | bool | `` | False |  | isForSubFeature |

Generated from the Part Studio `featurespecs` endpoint; regenerate with `python3 scripts/feature-specs.py <dump.json>`.
