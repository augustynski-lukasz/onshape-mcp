# `lengthTolerance`

| parameterId | type | enumName | default | options | notes |
| --- | --- | --- | --- | --- | --- |
| `precision` | enum | `PrecisionType` | DEFAULT | DEFAULT, ONES, TENTHS, HUNDREDTHS, THOUSANDTHS, TEN_THOUSANDTHS, HUNDRED_THOUSANDTHS, MILLIONTHS | Precision |
| `toleranceType` | enum | `LengthToleranceType` | DEFAULT | DEFAULT, SYMMETRICAL, DEVIATION, LIMITS, MIN, MAX, BASIC | Tolerance type |
| `deviation` | quantity | `` | 0 |  | Deviation; conditional |
| `upper` | quantity | `` | 0 |  | Upper; conditional |
| `positiveUpper` | bool | `` | True |  | +/-; conditional |
| `lower` | quantity | `` | 0 |  | Lower; conditional |
| `positiveLower` | bool | `` | False |  | +/-; conditional |

Generated from the Part Studio `featurespecs` endpoint; regenerate with `python3 scripts/feature-specs.py <dump.json>`.
