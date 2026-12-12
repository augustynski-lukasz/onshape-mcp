# `rib`

| parameterId | type | enumName | default | options | notes |
| --- | --- | --- | --- | --- | --- |
| `profiles` | query | `` |  |  | Sketch profiles |
| `parts` | query | `` |  |  | Parts |
| `thickness` | quantity | `` | 0.0025 |  | Thickness |
| `ribExtrusionDirection` | enum | `RibExtrusionDirection` | PARALLEL_TO_SKETCH_PLANE | PARALLEL_TO_SKETCH_PLANE, NORMAL_TO_SKETCH_PLANE | Rib extrusion direction |
| `oppositeDirection` | bool | `` | True |  | Opposite direction |
| `hasDraft` | bool | `` | False |  | Draft |
| `draftAngle` | quantity | `` | 3 |  | Draft angle; conditional |
| `draftOpposite` | bool | `` | False |  | Opposite direction; conditional |
| `extendProfilesUpToPart` | bool | `` | False |  | Extend profiles to part |
| `mergeRibs` | bool | `` | True |  | Merge ribs |

Generated from the Part Studio `featurespecs` endpoint; regenerate with `python3 scripts/feature-specs.py <dump.json>`.
