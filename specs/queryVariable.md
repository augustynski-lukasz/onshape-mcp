# `queryVariable`

| parameterId | type | enumName | default | options | notes |
| --- | --- | --- | --- | --- | --- |
| `name` | String-175 | `` |  |  | Name |
| `description` | String-175 | `` |  |  | Description |
| `selectionType` | enum | `SelectionType` | SELECTION | SELECTION, CREATED_BY, OWNED_BY, PROTRUSION, POCKET, HOLE, FILLETS, BOUNDED_FACES, LOOP_CHAIN_CONNECTED, PARALLEL, TANGENT_CONNECTED, MATCHING, ALL_SOLID_BODIES, EDGE_CONVEXITY, ADJACENT | Selection type |
| `seedType` | enum | `SeedType` | FACE | FACE, EDGE | Entity type; conditional |
| `selectionQuery` | query | `` |  |  | Selections; conditional |
| `createdByFeatures` | FeatureList-703 | `` |  |  | Created by features; conditional |
| `seedBodies` | query | `` |  |  | Entities; conditional |
| `seedFaces` | query | `` |  |  | Faces; conditional |
| `seedEdgesOrFaces` | query | `` |  |  | Edges or faces; conditional |
| `seedEdges` | query | `` |  |  | Edges; conditional |
| `entityType` | enum | `EntityType` | VERTEX | VERTEX, EDGE, FACE, BODY | Entity type; conditional |
| `filletCompareType` | enum | `FilletCompare` | EQUAL | EQUAL, LESS_EQUAL, GREATER_EQUAL | Fillet compare type; conditional |
| `boundedFacesBounds` | query | `` |  |  | Bounds; conditional |
| `edgeConvexityType` | enum | `EdgeConvexityType` | CONVEX | CONVEX, CONCAVE, SMOOTH, VARIABLE | Edge convexity type; conditional |
| `filterConstruction` | bool | `` | True |  | Filter construction entities; conditional |
| `filterByBodyType` | bool | `` | False |  | Filter by body type; conditional |
| `createdByBodyType` | enum | `BodyTypeOptions` | SOLID | SOLID, SHEET, WIRE, POINT, MATE_CONNECTOR, COMPOSITE | Body type; conditional |
| `seedQuery` | query | `` |  |  | Entities; conditional |
| `adjacencyType` | enum | `AdjacencyType` | VERTEX | VERTEX, EDGE | Shared; conditional |
| `edgeAdjacentEntityType` | enum | `EdgeAdjacentEntityType` | ALL | ALL, EDGE, FACE | Select; conditional |
| `vertexAdjacentEntityType` | enum | `VertexAdjacentEntityType` | ALL | ALL, EDGE, VERTEX, FACE | Select; conditional |
| `addAdditionalQueries` | bool | `` | False |  | Add additional queries |
| `additionalQueries` | Array-2600 | `` |  |  | Additional queries; conditional |
| `evaluateOnUse` | bool | `` | False |  | Evaluate on use |
| `showSelection` | bool | `` | True |  | Show selection |

Generated from the Part Studio `featurespecs` endpoint; regenerate with `python3 scripts/feature-specs.py <dump.json>`.
