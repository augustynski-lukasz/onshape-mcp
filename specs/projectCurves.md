# `projectCurves`

| parameterId | type | enumName | default | options | notes |
| --- | --- | --- | --- | --- | --- |
| `preselectedEntities` | query | `` |  |  | Preselection |
| `curveProjectionType` | enum | `CurveProjectionType` | TWO_SKETCHES | TWO_SKETCHES, CURVE_TO_FACE | Curve projection type |
| `sketchEdges1` | query | `` |  |  | First sketch; conditional |
| `sketchEdges2` | query | `` |  |  | Second sketch; conditional |
| `dropTools` | query | `` |  |  | Edges; conditional |
| `projectionType` | enum | `ProjectionType` | DIRECTION | DIRECTION, NORMAL_TO_TARGET | Projection direction type; conditional |
| `directionQuery` | query | `` |  |  | Direction; conditional |
| `oppositeDirection` | bool | `` | False |  | Opposite direction; conditional |
| `targets` | query | `` |  |  | Targets; conditional |
| `approximate` | bool | `` | False |  | Approximate |
| `approximationDegree` | quantity | `` | 3 |  | Target degree; conditional |
| `approximationMaxCPs` | quantity | `` | 15 |  | Maximum control points; conditional |
| `approximationTolerance` | quantity | `` | 1e-05 |  | Tolerance; conditional |
| `keepStartDerivative` | bool | `` | False |  | Keep start derivative; conditional |
| `keepEndDerivative` | bool | `` | False |  | Keep end derivative; conditional |
| `approximationShowDeviation` | bool | `` | False |  | Show deviation; conditional |
| `maxDeviation` | quantity | `` | 0 |  | Maximum deviation; conditional |

Generated from the Part Studio `featurespecs` endpoint; regenerate with `python3 scripts/feature-specs.py <dump.json>`.
