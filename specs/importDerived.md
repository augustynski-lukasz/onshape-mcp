# `importDerived`

| parameterId | type | enumName | default | options | notes |
| --- | --- | --- | --- | --- | --- |
| `newUI` | bool | `` | True |  | newUI |
| `partStudio` | ReferencePartStudio-1256 | `` |  |  | Part Studio; conditional |
| `preserveActiveSheetMetal` | bool | `` | False |  | Preserve active sheet metal models; conditional |
| `location` | query | `` |  |  | Locations; conditional |
| `placement` | enum | `DerivedPlacementType` | AT_ORIGIN | AT_ORIGIN, AT_MATE_CONNECTOR | Placement; conditional |
| `mateConnectorIndex` | quantity | `` | -1 |  | Mate connector index; conditional |
| `mateConnectorId` | quantity | `` | 0 |  | Base mate connector id; conditional |
| `mateConnectorIndexInFeature` | quantity | `` | -1 |  | Base mate connector feature index; conditional |
| `includeMateConnectors` | bool | `` | True |  | Include mate connectors; conditional |
| `includeProperties` | bool | `` | True |  | Include properties; conditional |
| `parts` | query | `` |  |  | Parts to import; conditional |
| `buildFunction` | Derived-736 | `` |  |  | buildFunction; conditional |

Generated from the Part Studio `featurespecs` endpoint; regenerate with `python3 scripts/feature-specs.py <dump.json>`.
