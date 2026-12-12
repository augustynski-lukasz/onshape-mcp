# `fill`

| parameterId | type | enumName | default | options | notes |
| --- | --- | --- | --- | --- | --- |
| `preselectedEntities` | query | `` |  |  | Preselection |
| `surfaceOperationType` | enum | `NewSurfaceOperationType` | NEW | NEW, ADD | Result body operation type |
| `edges` | Array-2600 | `` |  |  | Edges |
| `addGuides` | bool | `` | False |  | Guides |
| `guideEntities` | query | `` |  |  | Vertices or curves; conditional |
| `constraintMode` | enum | `FillConstraintMode` | PRECISE | PRECISE, SAMPLED | Mode; conditional |
| `sampleSize` | quantity | `` | 5 |  | Sample size; conditional |
| `showIsocurves` | bool | `` | False |  | Show isocurves |
| `curveCount` | quantity | `` | 10 |  | Count; conditional |
| `defaultSurfaceScope` | bool | `` | True |  | Merge with all; conditional |
| `booleanSurfaceScope` | query | `` |  |  | Merge scope; conditional |

Generated from the Part Studio `featurespecs` endpoint; regenerate with `python3 scripts/feature-specs.py <dump.json>`.
