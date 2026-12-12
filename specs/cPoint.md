# `cPoint`

| parameterId | type | enumName | default | options | notes |
| --- | --- | --- | --- | --- | --- |
| `pointType` | enum | `PointType` | EDGE_POINT | EDGE_POINT, MESH_POINT | Point type |
| `entities` | query | `` |  |  | Edge; conditional |
| `parameter` | quantity | `` | 0.5 |  | Parameter; conditional |
| `mesh` | query | `` |  |  | Mesh; conditional |
| `x` | quantity | `` | 0.025 |  | X; conditional |
| `y` | quantity | `` | 0.025 |  | Y; conditional |
| `z` | quantity | `` | 0.025 |  | Z; conditional |

Generated from the Part Studio `featurespecs` endpoint; regenerate with `python3 scripts/feature-specs.py <dump.json>`.
