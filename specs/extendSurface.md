# `extendSurface`

| parameterId | type | enumName | default | options | notes |
| --- | --- | --- | --- | --- | --- |
| `entities` | query | `` |  |  | Surface or boundary edges |
| `tangentPropagation` | bool | `` | True |  | Tangent propagation |
| `endCondition` | enum | `ExtendBoundingType` | BLIND | BLIND, UP_TO_FACE, UP_TO_BODY, UP_TO_VERTEX | Move end condition |
| `oppositeDirection` | bool | `` | False |  | Opposite direction; conditional |
| `extendDistance` | quantity | `` | 0.025 |  | Distance; conditional |
| `targetPart` | query | `` |  |  | Target; conditional |
| `targetFace` | query | `` |  |  | Target; conditional |
| `targetVertex` | query | `` |  |  | Target; conditional |
| `hasOffset` | bool | `` | False |  | Offset distance; conditional |
| `offset` | quantity | `` | 0.025 |  | Offset distance; conditional |
| `offsetOppositeDirection` | bool | `` | False |  | Opposite direction; conditional |
| `maintainCurvature` | bool | `` | False |  | Maintain curvature |

Generated from the Part Studio `featurespecs` endpoint; regenerate with `python3 scripts/feature-specs.py <dump.json>`.
