# `editCurve`

| parameterId | type | enumName | default | options | notes |
| --- | --- | --- | --- | --- | --- |
| `wire` | query | `` |  |  | Curves |
| `approximate` | bool | `` | False |  | Approximate |
| `approximationDegree` | quantity | `` | 3 |  | Target degree; conditional |
| `approximationMaxCPs` | quantity | `` | 15 |  | Maximum control points; conditional |
| `approximationTolerance` | quantity | `` | 1e-05 |  | Tolerance; conditional |
| `keepStartDerivative` | bool | `` | False |  | Keep start derivative; conditional |
| `keepEndDerivative` | bool | `` | False |  | Keep end derivative; conditional |
| `elevate` | bool | `` | False |  | Elevate |
| `elevationDegree` | quantity | `` | 3 |  | Target degree; conditional |
| `planarize` | bool | `` | False |  | Planarize |
| `planeReference` | enum | `PlaneReference` | BEST | BEST, YZPLANE, XZPLANE, XYPLANE, CUSTOM | Reference plane; conditional |
| `referencePlane` | query | `` |  |  | Entity or mate connector; conditional |
| `lockEnds` | bool | `` | False |  | Lock ends; conditional |
| `editControlPoints` | bool | `` | False |  | Edit control points |
| `editPointMode` | enum | `EditPointMode` | XYZ | XYZ, UVN_TANGENT, UVN_CONTROL_POLYGON | Edit mode; conditional |
| `selectedIndices` | Array-2600 | `` |  |  | Control point indices; conditional |
| `selectedIndex` | quantity | `` | 0 |  | Control point index; conditional |
| `controlPointEdits` | Array-2600 | `` |  |  | Points overrides; conditional |
| `showDetails` | bool | `` | True |  | Show details |
| `curveDegree` | quantity | `` | 0 |  | Degree; conditional |
| `curveNumCPs` | quantity | `` | 0 |  | Control points; conditional |
| `curveNumSpans` | quantity | `` | 0 |  | Spans; conditional |
| `approximationShowDeviation` | bool | `` | False |  | Show deviation |
| `maxDeviation` | quantity | `` | 0 |  | Maximum deviation; conditional |

Generated from the Part Studio `featurespecs` endpoint; regenerate with `python3 scripts/feature-specs.py <dump.json>`.
