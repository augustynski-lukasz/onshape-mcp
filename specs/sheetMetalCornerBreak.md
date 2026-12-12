# `sheetMetalCornerBreak`

| parameterId | type | enumName | default | options | notes |
| --- | --- | --- | --- | --- | --- |
| `blendType` | enum | `EdgeBlendType` | FILLET | FILLET, CHAMFER | Type |
| `entities` | query | `` |  |  | Entities to fillet or chamfer |
| `chamferMethod` | enum | `ChamferMethod` | FACE_OFFSET | FACE_OFFSET, APEX_RANGE | Measurement; conditional |
| `chamferType` | enum | `ChamferType` | EQUAL_OFFSETS | EQUAL_OFFSETS, TWO_OFFSETS, OFFSET_ANGLE | Chamfer type; conditional |
| `width` | quantity | `` | 0.005 |  | Distance; conditional |
| `width1` | quantity | `` | 0.005 |  | Distance 1; conditional |
| `oppositeDirection` | bool | `` | False |  | Opposite direction; conditional |
| `width2` | quantity | `` | 0.005 |  | Distance 2; conditional |
| `angle` | quantity | `` | 45 |  | Angle; conditional |
| `directionOverrides` | query | `` |  |  | Direction overrides; conditional |
| `blendControlType` | enum | `BlendControlType` | RADIUS | RADIUS, WIDTH | Measurement; conditional |
| `crossSection` | enum | `FilletCrossSection` | CIRCULAR | CIRCULAR, CONIC, CURVATURE | Control; conditional |
| `radius` | quantity | `` | 0.005 |  | Radius; conditional |
| `filletWidth` | quantity | `` | 0.005 |  | Width; conditional |
| `rho` | quantity | `` | 0.5 |  | Rho; conditional |
| `magnitude` | quantity | `` | 0.5 |  | Magnitude; conditional |
| `isAsymmetric` | bool | `` | False |  | Asymmetric; conditional |
| `otherRadius` | quantity | `` | 0.005 |  | Second radius; conditional |
| `flipAsymmetric` | bool | `` | False |  | Flip asymmetric; conditional |
| `allowEdgeOverflow` | bool | `` | False |  | Allow edge overflow; conditional |
| `keepEdges` | query | `` |  |  | Edges to keep; conditional |

Generated from the Part Studio `featurespecs` endpoint; regenerate with `python3 scripts/feature-specs.py <dump.json>`.
