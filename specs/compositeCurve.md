# `compositeCurve`

| parameterId | type | enumName | default | options | notes |
| --- | --- | --- | --- | --- | --- |
| `edges` | query | `` |  |  | Edges |
| `approximate` | bool | `` | False |  | Approximate |
| `approximationDegree` | quantity | `` | 3 |  | Target degree; conditional |
| `approximationMaxCPs` | quantity | `` | 15 |  | Maximum control points; conditional |
| `approximationTolerance` | quantity | `` | 1e-05 |  | Tolerance; conditional |
| `keepStartDerivative` | bool | `` | False |  | Keep start derivative; conditional |
| `keepEndDerivative` | bool | `` | False |  | Keep end derivative; conditional |
| `approximationShowDeviation` | bool | `` | False |  | Show deviation; conditional |
| `maxDeviation` | quantity | `` | 0 |  | Maximum deviation; conditional |

Generated from the Part Studio `featurespecs` endpoint; regenerate with `python3 scripts/feature-specs.py <dump.json>`.
