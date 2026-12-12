# `trimCurve`

| parameterId | type | default | options | notes |
| --- | --- | --- | --- | --- |
| `moveBoundaryType` | enum | TRIM | TRIM, EXTEND | Move curve boundary type |
| `wires` | query |  |  | Curves to adjust |
| `endCondition` | enum | BLIND | BLIND, UP_TO_ENTITY | End condition; conditional |
| `extensionDistance` | quantity | 0.025 |  | Distance; conditional |
| `extendTo` | query |  |  | Up to entity; conditional |
| `extensionShape` | enum | CURVATURE | CURVATURE, TANGENT | Extension shape; conditional |
| `trimTo` | query |  |  | Up to entity; conditional |
| `helpPoint` | query |  |  | Help point |
| `flipHeuristics` | bool | False |  | Opposite direction |

Generated from the Part Studio `featurespecs` endpoint; regenerate with `python3 scripts/feature-specs.py <dump.json>`.
