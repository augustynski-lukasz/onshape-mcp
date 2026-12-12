# `frame`

| parameterId | type | enumName | default | options | notes |
| --- | --- | --- | --- | --- | --- |
| `profileSketch` | ReferencePartStudio-1256 | `` |  |  | Sketch profile |
| `selections` | query | `` |  |  | Selections |
| `lockProfile` | bool | `` | False |  | Lock profile faces |
| `profileLockFaces` | query | `` |  |  | Faces to lock; conditional |
| `mergeTangentSegments` | bool | `` | True |  | Merge tangent segments |
| `angle` | quantity | `` | 0 |  | Angle |
| `mirrorProfile` | bool | `` | False |  | Mirror across Y axis |
| `angleReference` | query | `` |  |  | Angle reference |
| `defaultCornerType` | enum | `FrameCornerType` | MITER | MITER, BUTT, COPED_BUTT, NONE | Default corner type |
| `defaultButtFlip` | bool | `` | False |  | Flip corner; conditional |
| `cornerOverrides` | Array-2600 | `` |  |  | Corner overrides |
| `trim` | bool | `` | False |  | Limit frame ends |
| `trimPlanes` | query | `` |  |  | Faces to trim to; conditional |
| `trimBodies` | query | `` |  |  | Parts to trim to; conditional |
| `index` | quantity | `` | 4 |  | Index |

Generated from the Part Studio `featurespecs` endpoint; regenerate with `python3 scripts/feature-specs.py <dump.json>`.
