# `bridgingCurve`

| parameterId | type | enumName | default | options | notes |
| --- | --- | --- | --- | --- | --- |
| `preselectedEntities` | query | `` |  |  | Preselection |
| `side1` | query | `` |  |  | Start |
| `match1` | enum | `BridgingCurveMatchType` | TANGENCY | POSITION, TANGENCY, CURVATURE, G3 | Match |
| `flip1` | bool | `` | False |  | Opposite direction; conditional |
| `side2` | query | `` |  |  | End |
| `match2` | enum | `BridgingCurveMatchType` | TANGENCY | POSITION, TANGENCY, CURVATURE, G3 | Match |
| `flip2` | bool | `` | False |  | Opposite direction; conditional |
| `method` | enum | `BridgingCurveMethod` | CONTROL_POINTS | MAGNITUDE_BIAS, CONTROL_POINTS | Method; conditional |
| `editControlPoints` | bool | `` | False |  | Edit control points; conditional |
| `side1Magnitude` | quantity | `` | 1 |  | Start magnitude; conditional |
| `side1CurvatureOffset` | quantity | `` | 1 |  | Start curvature offset; conditional |
| `side1G3Offset` | quantity | `` | 1 |  | Start flow offset; conditional |
| `side2Magnitude` | quantity | `` | 1 |  | End magnitude; conditional |
| `side2CurvatureOffset` | quantity | `` | 1 |  | End curvature offset; conditional |
| `side2G3Offset` | quantity | `` | 1 |  | End flow offset; conditional |
| `magnitude` | quantity | `` | 1 |  | Magnitude; conditional |
| `bias` | quantity | `` | 0.5 |  | Bias; conditional |
| `side1HasVertex` | bool | `` | False |  | side1HasVertex |
| `side2HasVertex` | bool | `` | False |  | side2HasVertex |
| `editEdgePositions` | bool | `` | False |  | Edit edge positions; conditional |
| `startEdgeParameter` | quantity | `` | 0.5 |  | Start edge position; conditional |
| `endEdgeParameter` | quantity | `` | 0.5 |  | End edge position; conditional |
| `side1HasFace` | bool | `` | False |  | side1HasFace |
| `side2HasFace` | bool | `` | False |  | side2HasFace |
| `editTangencyAngles` | bool | `` | False |  | Edit tangency angles; conditional |
| `startAngle` | quantity | `` | 0 |  | Start angle; conditional |
| `endAngle` | quantity | `` | 0 |  | End angle; conditional |

Generated from the Part Studio `featurespecs` endpoint; regenerate with `python3 scripts/feature-specs.py <dump.json>`.
