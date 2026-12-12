# `splitPart`

| parameterId | type | enumName | default | options | notes |
| --- | --- | --- | --- | --- | --- |
| `splitType` | enum | `SplitType` | PART | PART, FACE | Split type |
| `targets` | query | `` |  |  | Parts, surfaces, or curves to split; conditional |
| `tool` | query | `` |  |  | Entity to split with; conditional |
| `keepTools` | bool | `` | False |  | Keep tools; conditional |
| `useTrimmed` | bool | `` | False |  | Trim to face boundaries; conditional |
| `keepBothSides` | bool | `` | True |  | Keep both sides; conditional |
| `keepFront` | bool | `` | True |  | Opposite direction; conditional |
| `faceTargets` | query | `` |  |  | Faces to split; conditional |
| `faceTools` | query | `` |  |  | Entities to split with; conditional |
| `projectionType` | enum | `ProjectionType` | DIRECTION | DIRECTION, NORMAL_TO_TARGET | Projection direction type; conditional |
| `useSketchPlaneDirection` | bool | `` | True |  | Use sketch plane direction; conditional |
| `directionQuery` | query | `` |  |  | Direction; conditional |
| `keepToolSurfaces` | bool | `` | True |  | Keep tool surfaces and curves; conditional |

Generated from the Part Studio `featurespecs` endpoint; regenerate with `python3 scripts/feature-specs.py <dump.json>`.
