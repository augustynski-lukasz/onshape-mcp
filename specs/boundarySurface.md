# `boundarySurface`

| parameterId | type | enumName | default | options | notes |
| --- | --- | --- | --- | --- | --- |
| `surfaceOperationType` | enum | `NewSurfaceOperationType` | NEW | NEW, ADD | Result body operation type |
| `uProfilesArray` | Array-2600 | `` |  |  | U profiles |
| `vProfilesArray` | Array-2600 | `` |  |  | V profiles |
| `showIsocurves` | bool | `` | False |  | Show isocurves |
| `curveCount` | quantity | `` | 10 |  | Count; conditional |
| `defaultSurfaceScope` | bool | `` | True |  | Merge with all; conditional |
| `booleanSurfaceScope` | query | `` |  |  | Merge scope; conditional |

Generated from the Part Studio `featurespecs` endpoint; regenerate with `python3 scripts/feature-specs.py <dump.json>`.
