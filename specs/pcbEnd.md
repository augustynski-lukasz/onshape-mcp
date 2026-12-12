# `pcbEnd`

| parameterId | type | enumName | default | options | notes |
| --- | --- | --- | --- | --- | --- |
| `initEntities` | query | `` |  |  | Entities |
| `unfoldType` | enum | `PcbUnfoldType` | UNFOLD_ALL | UNFOLD_ALL, UNFOLD_SELECTED, UNFOLD_NONE | Unfold type |
| `entitiesToUnfold` | query | `` |  |  | Bend or non-planar faces to unfold; conditional |
| `holdEntity` | query | `` |  |  | Wall face or bounding edge to hold; conditional |
| `pcbPart` | query | `` |  |  | PCB part to finish |

Generated from the Part Studio `featurespecs` endpoint; regenerate with `python3 scripts/feature-specs.py <dump.json>`.
