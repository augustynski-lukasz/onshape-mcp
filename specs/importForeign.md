# `importForeign`

| parameterId | type | enumName | default | options | notes |
| --- | --- | --- | --- | --- | --- |
| `dependsOnBlob` | bool | `` | False |  | Depends on blob |
| `blobData` | ReferenceCADImport-1792 | `` |  |  | Blob Data; conditional |
| `foreignId` | ForeignId-172 | `` |  |  | Foreign Id; conditional |
| `importAppearances` | bool | `` | False |  | Import appearances |
| `specifyMaterialData` | bool | `` | False |  | specifyMaterialData |
| `importMaterialDensity` | bool | `` | False |  | Import material density; conditional |
| `yAxisIsUp` | bool | `` | False |  | Source is 'Y Axis Up' |
| `allowFaultyParts` | bool | `` | False |  | Allow faulty parts |
| `specifyUnits` | bool | `` | False |  | specifyUnits |
| `unit` | enum | `LengthUnitNames` | Meter | Centimeter, Foot, Inch, Millimeter, Meter, Yard | Unit; conditional |
| `originalUnit` | enum | `LengthUnitNames` | Meter | Centimeter, Foot, Inch, Millimeter, Meter, Yard | Original unit; conditional |
| `flatten` | bool | `` | False |  | Flatten assembly |
| `maxAssembliesToCreate` | quantity | `` | 2 |  | Maximum number of assemblies created |
| `isInContext` | bool | `` | False |  | IsInContext |
| `createComposite` | bool | `` | False |  | Create composite |
| `compositeName` | String-175 | `` |  |  | Composite name; conditional |
| `fixSingleCompositeEmptyName` | bool | `` | False |  | fixSingleCompositeEmptyName |

Generated from the Part Studio `featurespecs` endpoint; regenerate with `python3 scripts/feature-specs.py <dump.json>`.
