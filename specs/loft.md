# `loft`

| parameterId | type | enumName | default | options | notes |
| --- | --- | --- | --- | --- | --- |
| `bodyType` | enum | `ExtendedToolBodyType` | SOLID | SOLID, SURFACE, THIN | Creation type |
| `operationType` | enum | `NewBodyOperationType` | NEW | NEW, ADD, REMOVE, INTERSECT | Result body operation type; conditional |
| `surfaceOperationType` | enum | `NewSurfaceOperationType` | NEW | NEW, ADD | Result body operation type; conditional |
| `sheetProfilesArray` | Array-2600 | `` |  |  | Profiles; conditional |
| `wireProfilesArray` | Array-2600 | `` |  |  | Profiles; conditional |
| `midplane` | bool | `` | False |  | Mid plane; conditional |
| `thickness1` | quantity | `` | 0.005 |  | Thickness 1; conditional |
| `flipWall` | bool | `` | False |  | Flip wall; conditional |
| `thickness2` | quantity | `` | 0 |  | Thickness 2; conditional |
| `thickness` | quantity | `` | 0.005 |  | Thickness; conditional |
| `startCondition` | enum | `LoftEndDerivativeType` | DEFAULT | DEFAULT, NORMAL_TO_PROFILE, TANGENT_TO_PROFILE, MATCH_TANGENT, MATCH_CURVATURE, NORMAL_DIRECTION, TANGENT_DIRECTION | Start profile condition |
| `adjacentFacesStart` | query | `` |  |  | Adjacent faces; conditional |
| `startMagnitude` | quantity | `` | 1 |  | Start magnitude; conditional |
| `startDirection` | query | `` |  |  | Start direction; conditional |
| `endCondition` | enum | `LoftEndDerivativeType` | DEFAULT | DEFAULT, NORMAL_TO_PROFILE, TANGENT_TO_PROFILE, MATCH_TANGENT, MATCH_CURVATURE, NORMAL_DIRECTION, TANGENT_DIRECTION | End profile condition |
| `adjacentFacesEnd` | query | `` |  |  | Adjacent faces; conditional |
| `endMagnitude` | quantity | `` | 1 |  | End magnitude; conditional |
| `endDirection` | query | `` |  |  | End direction; conditional |
| `trimProfiles` | bool | `` | False |  | Trim profiles; conditional |
| `addGuides` | bool | `` | False |  | Guides and continuity |
| `guidesArray` | Array-2600 | `` |  |  | Guides; conditional |
| `trimGuidesByProfiles` | bool | `` | True |  | Trim guides; conditional |
| `addSections` | bool | `` | False |  | Path |
| `spine` | query | `` |  |  | Edges, curves and sketches; conditional |
| `sectionCount` | quantity | `` | 5 |  | Section count; conditional |
| `matchConnections` | bool | `` | False |  | Connections |
| `connections` | Array-2600 | `` |  |  | Match connections; conditional |
| `makePeriodic` | bool | `` | False |  | Make periodic |
| `showIsocurves` | bool | `` | False |  | Show isocurves |
| `curveCount` | quantity | `` | 10 |  | Count; conditional |
| `trimEnds` | bool | `` | True |  | Trim ends; conditional |
| `defaultScope` | bool | `` | False |  | Merge with all; conditional |
| `booleanScope` | query | `` |  |  | Merge scope; conditional |
| `defaultSurfaceScope` | bool | `` | True |  | Merge with all; conditional |
| `booleanSurfaceScope` | query | `` |  |  | Merge scope; conditional |

Generated from the Part Studio `featurespecs` endpoint; regenerate with `python3 scripts/feature-specs.py <dump.json>`.
