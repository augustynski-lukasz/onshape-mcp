# `offsetCurveOnFace`

| parameterId | type | enumName | default | options | notes |
| --- | --- | --- | --- | --- | --- |
| `edges` | query | `` |  |  | Edges |
| `distance` | quantity | `` | 0.025 |  | Distance |
| `offsetType` | enum | `OffsetCurveType` | GEODESIC | GEODESIC, EUCLIDEAN | Offset type |
| `oppositeDirection` | bool | `` | False |  | Flip |
| `gapFill` | enum | `GapFill` | LINEAR | LINEAR, ROUND | Gap fill |
| `scope` | enum | `OffsetCurveScope` | OFFSET | OFFSET, OFFSET_AND_EXTEND, OFFSET_EXTEND_AND_SPLIT | Scope |
| `trim` | bool | `` | False |  | Trim; conditional |
| `startTrim` | quantity | `` | 0 |  | Start trim; conditional |
| `equalTrim` | bool | `` | False |  | Equal trim; conditional |
| `endTrim` | quantity | `` | 0 |  | End trim; conditional |
| `targets` | query | `` |  |  | Targets |
| `approximate` | bool | `` | False |  | Approximate; conditional |
| `approximationDegree` | quantity | `` | 3 |  | Target degree; conditional |
| `approximationMaxCPs` | quantity | `` | 15 |  | Maximum control points; conditional |
| `approximationTolerance` | quantity | `` | 1e-05 |  | Tolerance; conditional |
| `keepStartDerivative` | bool | `` | False |  | Keep start derivative; conditional |
| `keepEndDerivative` | bool | `` | False |  | Keep end derivative; conditional |
| `approximationShowDeviation` | bool | `` | False |  | Show deviation; conditional |
| `maxDeviation` | quantity | `` | 0 |  | Maximum deviation; conditional |

Generated from the Part Studio `featurespecs` endpoint; regenerate with `python3 scripts/feature-specs.py <dump.json>`.
