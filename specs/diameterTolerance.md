# `diameterTolerance`

| parameterId | type | enumName | default | options | notes |
| --- | --- | --- | --- | --- | --- |
| `precision` | enum | `PrecisionType` | DEFAULT | DEFAULT, ONES, TENTHS, HUNDREDTHS, THOUSANDTHS, TEN_THOUSANDTHS, HUNDRED_THOUSANDTHS, MILLIONTHS | Precision |
| `toleranceType` | enum | `DiameterToleranceType` | DEFAULT | DEFAULT, SYMMETRICAL, DEVIATION, LIMITS, MIN, MAX, FIT, FIT_WITH_TOLERANCE, FIT_TOLERANCE_ONLY | Tolerance type |
| `deviation` | quantity | `` | 0 |  | Deviation; conditional |
| `upper` | quantity | `` | 0 |  | Upper; conditional |
| `positiveUpper` | bool | `` | True |  | +/-; conditional |
| `lower` | quantity | `` | 0 |  | Lower; conditional |
| `positiveLower` | bool | `` | False |  | +/-; conditional |
| `fitLookupPath` | LookupTablePath-761 | `` | {'fit': 'User defined', 'standard': 'ISO', 'shaftClass': 'None', 'holeClass': 'A9'} |  | Fit type; conditional |

Generated from the Part Studio `featurespecs` endpoint; regenerate with `python3 scripts/feature-specs.py <dump.json>`.
