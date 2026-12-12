# `sheetMetalRecognize`

| parameterId | type | enumName | default | options | notes |
| --- | --- | --- | --- | --- | --- |
| `bodies` | query | `` |  |  | Bodies |
| `radius` | quantity | `` | 0.025 |  | Radius |
| `changeThickness` | bool | `` | False |  | Change thickness |
| `surfaceThickness` | quantity | `` | 0.025 |  | Thickness; conditional |
| `keepInputParts` | bool | `` | False |  | Keep input parts |
| `kFactor` | quantity | `` | 1 |  | K Factor |
| `minimalClearance` | quantity | `` | 0.025 |  | Minimal gap |

Generated from the Part Studio `featurespecs` endpoint; regenerate with `python3 scripts/feature-specs.py <dump.json>`.
