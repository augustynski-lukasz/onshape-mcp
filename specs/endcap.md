# `endcap`

| parameterId | type | enumName | default | options | notes |
| --- | --- | --- | --- | --- | --- |
| `faces` | query | `` |  |  | Faces |
| `profileType` | enum | `ProfileType` | MATCH_PROFILE | MATCH_PROFILE, RECTANGLE, CIRCLE, INTERNAL | Profile type |
| `thickness` | quantity | `` | 0.005 |  | Thickness |
| `thicknessDirection` | bool | `` | False |  | Opposite direction; conditional |
| `offsetDistance` | quantity | `` | 0 |  | Offset; conditional |
| `offsetDirection` | bool | `` | False |  | Opposite direction; conditional |
| `internalOffsetDistance` | quantity | `` | 0 |  | Offset; conditional |
| `internalShiftDistance` | quantity | `` | 0 |  | Inset; conditional |
| `cornersType` | enum | `CornerType` | NONE | NONE, CHAMFER, FILLET | Treatment type; conditional |
| `cornerDistance` | quantity | `` | 0.005 |  | Length; conditional |
| `cornerRadius` | quantity | `` | 0.005 |  | Radius; conditional |

Generated from the Part Studio `featurespecs` endpoint; regenerate with `python3 scripts/feature-specs.py <dump.json>`.
