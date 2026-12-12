# `gusset`

| parameterId | type | enumName | default | options | notes |
| --- | --- | --- | --- | --- | --- |
| `edges` | query | `` |  |  | Edges |
| `gussetType` | enum | `GussetStyleType` | TRIANGLE | TRIANGLE, RECTANGLE | Gusset type |
| `length` | quantity | `` | 0.025 |  | Length |
| `shouldFlipBaseSides` | bool | `` | False |  | Flip base sides; conditional |
| `thickness` | quantity | `` | 0.025 |  | Thickness |
| `chamfer` | bool | `` | False |  | Chamfer; conditional |
| `chamferSize` | quantity | `` | 0.001 |  | Chamfer size; conditional |
| `gussetPosition` | enum | `GussetPosition` | CENTERED | CENTERED, ALIGNED | Gusset position |
| `alignedReference` | query | `` |  |  | Alignment entity; conditional |
| `shouldFlipAlignment` | bool | `` | False |  | Opposite alignment; conditional |
| `offset` | quantity | `` | 0 |  | Offset distance |
| `shouldFlipOffset` | bool | `` | False |  | Opposite direction |
| `baseSweptFaces` | query | `` |  |  | Base faces |

Generated from the Part Studio `featurespecs` endpoint; regenerate with `python3 scripts/feature-specs.py <dump.json>`.
