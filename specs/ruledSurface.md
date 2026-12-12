# `ruledSurface`

| parameterId | type | enumName | default | options | notes |
| --- | --- | --- | --- | --- | --- |
| `surfaceOperationType` | enum | `NewSurfaceOperationType` | NEW | NEW, ADD | Result body operation type |
| `edges` | query | `` |  |  | Edges and curves for ruled surface path |
| `ruledType` | enum | `RuledSurfaceInterfaceType` | NORMAL | NORMAL, TANGENT, ALIGNED_WITH_VECTOR, ANGLE_FROM_VECTOR | Ruled surface type |
| `axis` | query | `` |  |  | Direction; conditional |
| `angleFromVector` | quantity | `` | 90 |  | Angle; conditional |
| `oppositeAngleFromVector` | bool | `` | False |  | Opposite direction; conditional |
| `angle` | quantity | `` | 0 |  | Angle; conditional |
| `oppositeAngle` | bool | `` | False |  | Opposite direction; conditional |
| `distance` | quantity | `` | 0.025 |  | Distance |
| `oppositeDirection` | bool | `` | False |  | Opposite direction |
| `referenceFaces` | query | `` |  |  | Reference faces; conditional |
| `vertexOverrides` | Array-2600 | `` |  |  | Vertex overrides |
| `useCubicInterpolation` | bool | `` | False |  | Use cubic interpolation |
| `showRuledLines` | bool | `` | False |  | Show ruled lines |
| `ruledLineCount` | quantity | `` | 40 |  | Count; conditional |
| `cornerType` | enum | `RuledSurfaceCornerType` | SPUN | SPUN, EXTENDED, LOFTED, NO_CORNER | Corner type |
| `defaultSurfaceScope` | bool | `` | True |  | Merge with all; conditional |
| `booleanSurfaceScope` | query | `` |  |  | Merge scope; conditional |

Generated from the Part Studio `featurespecs` endpoint; regenerate with `python3 scripts/feature-specs.py <dump.json>`.
