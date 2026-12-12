# `routingCurve`

| parameterId | type | enumName | default | options | notes |
| --- | --- | --- | --- | --- | --- |
| `preselectedEntities` | query | `` |  |  | Preselection |
| `curveType` | enum | `RoutingCurveType` | INTERPOLATED_SPLINE | INTERPOLATED_SPLINE, POLYLINE | Curve type |
| `bendRadius` | quantity | `` | 0 |  | Bend radius; conditional |
| `hasTargetLength` | bool | `` | False |  | Target length; conditional |
| `targetLength` | quantity | `` | 0.025 |  | Target length; conditional |
| `step` | enum | `CurveStep` | POINTS | POINTS, SEGMENTS | Step |
| `inputType` | enum | `InputType` | VERTEX | VERTEX, CURVE, CSV | Input type; conditional |
| `inputVertices` | query | `` |  |  | Vertices; conditional |
| `inputCurve` | query | `` |  |  | Edges; conditional |
| `samples` | quantity | `` | 5 |  | Number of samples; conditional |
| `inputData` | ReferenceTable-1520 | `` |  |  | Table; conditional |
| `startColumn` | quantity | `` | 0 |  | Data start column (0,1,2,.); conditional |
| `csvUnit` | enum | `LengthUnitNames` | Meter | Centimeter, Foot, Inch, Millimeter, Meter, Yard | Unit; conditional |
| `overwritePoints` | bool | `` | True |  | Overwrite points; conditional |
| `processInputs` | Button-4111 | `` |  |  | Process; conditional |
| `isPeriodic` | bool | `` | False |  | Closed; conditional |
| `curveBaseCSys` | query | `` |  |  | Curve reference; conditional |
| `pointsEditType` | enum | `PointsEditType` | SINGLE | SINGLE, MULTI | Point edit type; conditional |
| `multiEditReference` | query | `` |  |  | Edit reference; conditional |
| `selectedIndices` | Array-2600 | `` |  |  | Selected points; conditional |
| `multiDx` | quantity | `` | 0 |  | Multi X offset; conditional |
| `multiDy` | quantity | `` | 0 |  | Multi Y offset; conditional |
| `multiDz` | quantity | `` | 0 |  | Multi Z offset; conditional |
| `multiRotationMatrix` | quantity | `` | 0 |  | Multi rotation matrix; conditional |
| `pointIndex` | quantity | `` | 0 |  | Selected Point; conditional |
| `previousPoint` | Button-4111 | `` |  |  | Previous; conditional |
| `nextPoint` | Button-4111 | `` |  |  | Next; conditional |
| `points` | Array-2600 | `` |  |  | Points; conditional |
| `resetTriad` | Button-4111 | `` |  |  | Reset triad; conditional |
| `addPointOnAxisDrag` | bool | `` | False |  | Add point on axis drag; conditional |
| `showCSys` | bool | `` | True |  | Show reference coordinate system; conditional |
| `keepPoints` | bool | `` | False |  | Keep points; conditional |
| `segmentIndex` | quantity | `` | -1 |  | Segment index; conditional |
| `segmentEditType` | enum | `SegmentEditType` | ADD | ADD, ORTHOGONAL | Segment edit type; conditional |
| `numPointsToAdd` | quantity | `` | 1 |  | Number of points to add; conditional |
| `orthoCsys` | enum | `OrthoCoordSystem` | WORLD | WORLD, CURVE, OTHER | Coordinate system; conditional |
| `orthoCsysMate` | query | `` |  |  | Orthogonal path coordinate system; conditional |
| `solutionIndex` | quantity | `` | 0 |  | Solution index; conditional |
| `orthoPrevious` | Button-4111 | `` |  |  | Previous; conditional |
| `orthoNext` | Button-4111 | `` |  |  | Next; conditional |
| `confirmOrthoPath` | Button-4111 | `` |  |  | Confirm; conditional |
| `hiddenReferences` | query | `` |  |  | Hidden references; conditional |
| `curveLength` | quantity | `` | 0 |  | Curve length |

Generated from the Part Studio `featurespecs` endpoint; regenerate with `python3 scripts/feature-specs.py <dump.json>`.
