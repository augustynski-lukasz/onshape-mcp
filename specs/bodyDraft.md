# `bodyDraft`

| parameterId | type | enumName | default | options | notes |
| --- | --- | --- | --- | --- | --- |
| `preselection` | query | `` |  |  | Preselection |
| `selectionType` | enum | `BodyDraftSelectionType` | PARTS | PARTS, FACES, EDGES | Draft scope |
| `topEdges` | query | `` |  |  | Edges; conditional |
| `faces` | query | `` |  |  | Faces; conditional |
| `bodies` | query | `` |  |  | Parts; conditional |
| `excludeFaces` | query | `` |  |  | Faces to exclude; conditional |
| `draftOnSelf` | bool | `` | False |  | Draft on self |
| `pullDirection` | query | `` |  |  | Pull direction |
| `flipPullDirection` | bool | `` | False |  | Flip pull direction |
| `partingObject` | query | `` |  |  | Parting entity; conditional |
| `angle` | quantity | `` | 3 |  | Angle |
| `bothSides` | bool | `` | False |  | Symmetric |
| `bottomEdges` | query | `` |  |  | Bottom edges; conditional |
| `matchFacesAtParting` | bool | `` | True |  | Match faces at parting; conditional |
| `matchFaceType` | enum | `BodyDraftMatchFaceType` | TANGENT_TO_FACE | TANGENT_TO_FACE, REFERENCE_EDGE | Match type; conditional |
| `concaveRepair` | enum | `BodyDraftConcaveRepairType` | NONE | NONE, RADIUS, MIX | Concave repair; conditional |
| `concaveRepairRadius` | quantity | `` | 0.005 |  | Radius; conditional |
| `cornerType` | enum | `BodyDraftCornerType` | EXTEND | EXTEND, PLANE | Corner type |
| `keepMaterial` | bool | `` | False |  | Keep material |

Generated from the Part Studio `featurespecs` endpoint; regenerate with `python3 scripts/feature-specs.py <dump.json>`.
