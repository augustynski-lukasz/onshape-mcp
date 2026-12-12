# `faceBlend`

| parameterId | type | enumName | default | options | notes |
| --- | --- | --- | --- | --- | --- |
| `side1` | query | `` |  |  | Side 1 |
| `flipSide1` | bool | `` | False |  | Flip side 1 |
| `side2` | query | `` |  |  | Side 2 |
| `flipSide2` | bool | `` | False |  | Flip side 2 |
| `propagation` | bool | `` | True |  | Propagation |
| `propagationType` | enum | `FaceBlendPropagation` | TANGENT | TANGENT, ADJACENT, CUSTOM | Propagation type; conditional |
| `propagationAngle` | quantity | `` | 0 |  | Maximum angle; conditional |
| `crossSection` | enum | `FaceBlendCrossSection` | ROLLING_BALL | ROLLING_BALL, SWEPT_PROFILE | Cross section |
| `spine` | query | `` |  |  | Spine; conditional |
| `blendControlType` | enum | `BlendControlType` | RADIUS | RADIUS, WIDTH | Measurement |
| `radius` | quantity | `` | 0.005 |  | Radius; conditional |
| `width` | quantity | `` | 0.005 |  | Width; conditional |
| `asymmetric` | bool | `` | False |  | Asymmetric |
| `secondRadius` | quantity | `` | 0.005 |  | Second radius; conditional |
| `widthRatio` | quantity | `` | 1 |  | Ratio; conditional |
| `switchAsymmetric` | bool | `` | False |  | Switch side; conditional |
| `crossSectionShape` | enum | `FaceBlendCrossSectionShape` | CIRCULAR | CIRCULAR, CONIC, CURVATURE, CHAMFER | Control |
| `rho` | quantity | `` | 0.5 |  | Rho; conditional |
| `magnitude` | quantity | `` | 0.5 |  | Magnitude; conditional |
| `tangentHoldLines` | bool | `` | False |  | Tangent hold lines |
| `tangentEdges` | query | `` |  |  | Tangent edges; conditional |
| `inverseTangentEdges` | query | `` |  |  | Inverse tangent edges; conditional |
| `conicHoldLines` | bool | `` | False |  | Conic hold lines |
| `conicEdges` | query | `` |  |  | Conic edges; conditional |
| `inverseConicEdges` | query | `` |  |  | Inverse conic edges; conditional |
| `hasCliffEdges` | bool | `` | False |  | Cliff edges |
| `cliffEdges` | query | `` |  |  | Cliff edges; conditional |
| `hasCaps` | bool | `` | False |  | Caps |
| `caps` | Array-2600 | `` |  |  | Caps; conditional |
| `hasLimits` | bool | `` | False |  | Limits |
| `limitPlane1` | query | `` |  |  | Plane limit; conditional |
| `limitPlane1Flip` | bool | `` | False |  | Flip first plane; conditional |
| `limitPlane2` | query | `` |  |  | Second plane limit; conditional |
| `limitPlane2Flip` | bool | `` | False |  | Flip second plane; conditional |
| `faceLimits` | query | `` |  |  | Face limits; conditional |
| `edgeLimits` | Array-2600 | `` |  |  | Edge limits; conditional |
| `hasHelpPoint` | bool | `` | False |  | Help point |
| `helpPoint` | query | `` |  |  | Help point; conditional |
| `trim` | enum | `FaceBlendTrimType` | WALLS | WALLS, SHORT, LONG, NO_TRIM | Trim type |
| `detach` | bool | `` | False |  | Detached |
| `showIsocurves` | bool | `` | False |  | Show isocurves |
| `curveCount` | quantity | `` | 10 |  | Count; conditional |

Generated from the Part Studio `featurespecs` endpoint; regenerate with `python3 scripts/feature-specs.py <dump.json>`.
