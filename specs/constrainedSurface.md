# `constrainedSurface`

| parameterId | type | enumName | default | options | notes |
| --- | --- | --- | --- | --- | --- |
| `csType` | enum | `ConstrainedSurfaceType` | POINTS | POINTS, MESH | Type |
| `vertices` | Array-2600 | `` |  |  | Vertices; conditional |
| `meshes` | query | `` |  |  | Mesh bodies or faces; conditional |
| `tolerance` | quantity | `` | 1e-05 |  | Tolerance |
| `optimize` | enum | `OptimizationMethod` | PERF | PERF, SMOOTH | Optimize |
| `computeDeviation` | bool | `` | False |  | Deviation |
| `maxDeviation` | quantity | `` | 0 |  | Maximum deviation; conditional |
| `showDeviation` | bool | `` | False |  | Show deviation; conditional |
| `deviationType` | enum | `DeviationType` | MAX | MAX, ALL | Deviation type; conditional |
| `limit` | quantity | `` | 0 |  | Limit; conditional |

Generated from the Part Studio `featurespecs` endpoint; regenerate with `python3 scripts/feature-specs.py <dump.json>`.
