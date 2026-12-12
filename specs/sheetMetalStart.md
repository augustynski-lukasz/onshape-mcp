# `sheetMetalStart`

| parameterId | type | enumName | default | options | notes |
| --- | --- | --- | --- | --- | --- |
| `initEntities` | query | `` |  |  | Entities |
| `process` | enum | `SMProcessType` | CONVERT | CONVERT, EXTRUDE, THICKEN | Process |
| `partToConvert` | query | `` |  |  | Parts and surfaces to convert; conditional |
| `facesToExclude` | query | `` |  |  | Faces to exclude; conditional |
| `sketchCurves` | query | `` |  |  | Sketch curves to extrude; conditional |
| `bendArcs` | query | `` |  |  | Arcs to extrude as bends; conditional |
| `endBound` | enum | `SMExtrudeBoundingType` | BLIND | BLIND, UP_TO_NEXT, UP_TO_SURFACE, UP_TO_BODY, UP_TO_VERTEX | End type; conditional |
| `oppositeExtrudeDirection` | bool | `` | False |  | Opposite direction; conditional |
| `depth` | quantity | `` | 0.025 |  | Depth; conditional |
| `endBoundEntityFace` | query | `` |  |  | Up to face; conditional |
| `endBoundEntityBody` | query | `` |  |  | Up to surface or part; conditional |
| `endBoundEntityVertex` | query | `` |  |  | Up to vertex or mate connector; conditional |
| `hasOffset` | bool | `` | False |  | Offset distance; conditional |
| `offsetDistance` | quantity | `` | 0.025 |  | Offset distance; conditional |
| `offsetOppositeDirection` | bool | `` | False |  | Opposite direction; conditional |
| `symmetric` | bool | `` | False |  | Symmetric; conditional |
| `hasSecondDirection` | bool | `` | False |  | Second end position; conditional |
| `secondDirectionBound` | enum | `SMExtrudeBoundingType` | BLIND | BLIND, UP_TO_NEXT, UP_TO_SURFACE, UP_TO_BODY, UP_TO_VERTEX | End type; conditional |
| `secondDirectionOppositeExtrudeDirection` | bool | `` | True |  | Opposite direction; conditional |
| `secondDirectionDepth` | quantity | `` | 0.025 |  | Depth; conditional |
| `secondDirectionBoundEntityFace` | query | `` |  |  | Up to face; conditional |
| `secondDirectionBoundEntityBody` | query | `` |  |  | Up to surface or part; conditional |
| `secondDirectionBoundEntityVertex` | query | `` |  |  | Up to vertex or mate connector; conditional |
| `hasSecondDirectionOffset` | bool | `` | False |  | Offset distance; conditional |
| `secondDirectionOffsetDistance` | quantity | `` | 0.025 |  | Offset distance; conditional |
| `secondDirectionOffsetOppositeDirection` | bool | `` | False |  | Opposite direction; conditional |
| `regions` | query | `` |  |  | Faces or sketch regions to thicken; conditional |
| `tangentPropagation` | bool | `` | False |  | Tangent propagation; conditional |
| `bends` | query | `` |  |  | Edges or cylinders to bend; conditional |
| `clearance` | quantity | `` | 0 |  | Clearance from input; conditional |
| `bendsIncluded` | bool | `` | False |  | Include bends; conditional |
| `keepInputParts` | bool | `` | False |  | Keep input parts; conditional |
| `thickness` | quantity | `` | 0.0016 |  | Thickness |
| `oppositeDirection` | bool | `` | False |  | Opposite direction |
| `radius` | quantity | `` | 0.0023 |  | Bend radius |
| `flipDirectionUp` | bool | `` | False |  | Flip direction up |
| `bendCalculationType` | enum | `SMBendCalculationType` | K_FACTOR | K_FACTOR, BEND_ALLOWANCE, BEND_DEDUCTION | Bend calculation |
| `kFactor` | quantity | `` | 0.45 |  | Default bend K Factor |
| `kFactorRolled` | quantity | `` | 0.5 |  | Rolled K Factor |
| `minimalClearance` | quantity | `` | 2e-05 |  | Minimal gap |
| `defaultCornerStyle` | enum | `SMCornerStrategyType` | SIMPLE | SIZED_RECTANGLE, RECTANGLE, SIZED_ROUND, ROUND, CLOSED, SIMPLE | Corner relief type |
| `defaultCornerReliefScale` | quantity | `` | 1.5 |  | Corner relief scale; conditional |
| `defaultRoundReliefDiameter` | quantity | `` | 0.005 |  | Corner relief diameter; conditional |
| `defaultSquareReliefWidth` | quantity | `` | 0.005 |  | Corner relief width; conditional |
| `defaultBendReliefStyle` | enum | `SMBendStrategyType` | OBROUND | RECTANGLE, OBROUND, TEAR | Bend relief type |
| `defaultBendReliefDepthScale` | quantity | `` | 2 |  | Bend relief depth scale; conditional |
| `defaultBendReliefScale` | quantity | `` | 1.0625 |  | Bend relief width scale; conditional |

Generated from the Part Studio `featurespecs` endpoint; regenerate with `python3 scripts/feature-specs.py <dump.json>`.
