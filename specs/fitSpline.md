# `fitSpline`

| parameterId | type | enumName | default | options | notes |
| --- | --- | --- | --- | --- | --- |
| `initEntities` | query | `` |  |  | Entities |
| `fitType` | enum | `FitSplineType` | VERTICES | VERTICES, EDGES | Approximation type |
| `vertices` | query | `` |  |  | Vertices; conditional |
| `closed` | bool | `` | False |  | Closed spline; conditional |
| `startDirection` | query | `` |  |  | Start direction; conditional |
| `startMagnitude` | quantity | `` | 1 |  | Start magnitude; conditional |
| `oppositeDirectionStart` | bool | `` | False |  | Opposite direction; conditional |
| `matchStartCurvature` | bool | `` | False |  | Match curvature at start; conditional |
| `endDirection` | query | `` |  |  | End direction; conditional |
| `endMagnitude` | quantity | `` | 1 |  | End magnitude; conditional |
| `oppositeDirectionEnd` | bool | `` | False |  | Opposite direction; conditional |
| `matchEndCurvature` | bool | `` | False |  | Match curvature at end; conditional |
| `hasStartDirection` | bool | `` | False |  | Has start direction; conditional |
| `hasEndDirection` | bool | `` | False |  | Has end direction; conditional |
| `edges` | query | `` |  |  | Edges; conditional |
| `approximate` | bool | `` | False |  | Approximate |
| `approximationDegree` | quantity | `` | 3 |  | Target degree; conditional |
| `approximationMaxCPs` | quantity | `` | 15 |  | Maximum control points; conditional |
| `approximationTolerance` | quantity | `` | 1e-05 |  | Tolerance; conditional |
| `keepStartDerivative` | bool | `` | False |  | Keep start derivative; conditional |
| `keepEndDerivative` | bool | `` | False |  | Keep end derivative; conditional |
| `approximationShowDeviation` | bool | `` | False |  | Show deviation; conditional |
| `maxDeviation` | quantity | `` | 0 |  | Maximum deviation; conditional |

Generated from the Part Studio `featurespecs` endpoint; regenerate with `python3 scripts/feature-specs.py <dump.json>`.
