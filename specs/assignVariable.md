# `assignVariable`

| parameterId | type | enumName | default | options | notes |
| --- | --- | --- | --- | --- | --- |
| `initEntities` | query | `` |  |  | Entities |
| `mode` | enum | `VariableMode` | ASSIGNED | ASSIGNED, MEASURED, TABLE | Mode |
| `variableType` | enum | `VariableType` | LENGTH | LENGTH, ANGLE, NUMBER, ANY | Variable type; conditional |
| `measurementMode` | enum | `VariableMeasurementMode` | DISTANCE | DISTANCE, LENGTH, DIAMETER | Measurement; conditional |
| `name` | String-175 | `` |  |  | Name |
| `lengthValue` | quantity | `` | 0 |  | Value; conditional |
| `angleValue` | quantity | `` | 0 |  | Value; conditional |
| `numberValue` | quantity | `` | 0 |  | Value; conditional |
| `anyValue` | quantity | `` | 0 |  | Value; conditional |
| `value` | quantity | `` | 0 |  | value; conditional |
| `csv` | ReferenceTable-1520 | `` |  |  | CSV file; conditional |
| `rowAccessType` | enum | `AccessType` | INDEX | INDEX, INDEX_RANGE, LABEL, ALL | Access type; conditional |
| `rowIndex` | quantity | `` | 0 |  | Index (0-based); conditional |
| `rowValue` | String-175 | `` |  |  | Value; conditional |
| `rowRegexp` | bool | `` | False |  | Regular expression; conditional |
| `rowMinIndex` | quantity | `` | 0 |  | Min index (0-based); conditional |
| `rowMaxIndex` | quantity | `` | 0 |  | Max index (0-based); conditional |
| `rowResult` | enum | `ResultType` | SINGLE | SINGLE, ARRAY, MAP | Result type; conditional |
| `rowLabelIndex` | quantity | `` | 0 |  | Label column index; conditional |
| `columnAccessType` | enum | `AccessType` | INDEX | INDEX, INDEX_RANGE, LABEL, ALL | Access type; conditional |
| `columnIndex` | quantity | `` | 0 |  | Index (0-based); conditional |
| `columnValue` | String-175 | `` |  |  | Value; conditional |
| `columnRegexp` | bool | `` | False |  | Regular expression; conditional |
| `columnMinIndex` | quantity | `` | 0 |  | Min index (0-based); conditional |
| `columnMaxIndex` | quantity | `` | 0 |  | Max index (0-based); conditional |
| `columnResult` | enum | `ResultType` | SINGLE | SINGLE, ARRAY, MAP | Result type; conditional |
| `columnLabelIndex` | quantity | `` | 0 |  | Label row index; conditional |
| `useConversionFactor` | bool | `` | False |  | Conversion factor; conditional |
| `conversionFactor` | quantity | `` | 0 |  | Conversion factor; conditional |
| `entityCouple` | query | `` |  |  | Entities to measure between; conditional |
| `minmax` | enum | `VariableMinMaxSelection` | MINIMUM | MINIMUM, MAXIMUM | Minimum/Maximum; conditional |
| `extendEntities` | bool | `` | False |  | Extend entities; conditional |
| `measureFromAxis` | bool | `` | False |  | Use axis; conditional |
| `distance` | quantity | `` | 0 |  | Distance; conditional |
| `xOffset` | quantity | `` | 0 |  | Along X; conditional |
| `yOffset` | quantity | `` | 0 |  | Along Y; conditional |
| `zOffset` | quantity | `` | 0 |  | Along Z; conditional |
| `componentSelector` | enum | `AxisWithCustom` | DISTANCE | DISTANCE, X, Y, Z, CUSTOM | Value to record; conditional |
| `customDirection` | query | `` |  |  | Custom direction; conditional |
| `customOffset` | quantity | `` | 0 |  | Along custom; conditional |
| `lengthEntities` | query | `` |  |  | Entities; conditional |
| `radius` | bool | `` | False |  | Radius; conditional |
| `diameterEntity` | query | `` |  |  | Entity; conditional |
| `description` | String-175 | `` |  |  | Description |

Generated from the Part Studio `featurespecs` endpoint; regenerate with `python3 scripts/feature-specs.py <dump.json>`.
