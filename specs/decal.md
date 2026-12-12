# `decal`

| parameterId | type | enumName | default | options | notes |
| --- | --- | --- | --- | --- | --- |
| `image` | ReferenceImage-1722 | `` |  |  | Image |
| `face` | query | `` |  |  | Face |
| `angle` | quantity | `` | 0 |  | Angle |
| `angleOppositeDirection` | bool | `` | False |  | Angle opposite direction |
| `uShift` | quantity | `` | 0 |  | U shift |
| `vShift` | quantity | `` | 0 |  | V shift |
| `realign` | bool | `` | False |  | Realign |
| `originConnector` | query | `` |  |  | Placement origin; conditional |
| `horizontalReference` | query | `` |  |  | Horizontal reference; conditional |
| `maintainAspectRatio` | bool | `` | True |  | Maintain aspect ratio |
| `aspectRatioConstraint` | enum | `ImageAspectRatioConstraint` | WIDTH_DRIVING | WIDTH_DRIVING, HEIGHT_DRIVING | Aspect ratio constraint; conditional |
| `width` | quantity | `` | 0.025 |  | Width; conditional |
| `height` | quantity | `` | 0.025 |  | Height; conditional |
| `imageOriginIndex` | quantity | `` | 4 |  | Image origin index |

Generated from the Part Studio `featurespecs` endpoint; regenerate with `python3 scripts/feature-specs.py <dump.json>`.
