# `fillet`

| parameterId | type | enumName | default | options | notes |
| --- | --- | --- | --- | --- | --- |
| `filletType` | enum | `FilletType` | EDGE | EDGE, FULL_ROUND | Fillet type |
| `entities` | query | `` |  |  | Entities to fillet; conditional |
| `side1Face` | query | `` |  |  | First side face; conditional |
| `side2Face` | query | `` |  |  | Second side face; conditional |
| `centerFaces` | query | `` |  |  | Faces to round; conditional |
| `tangentPropagation` | bool | `` | True |  | Tangent propagation |
| `blendControlType` | enum | `BlendControlType` | RADIUS | RADIUS, WIDTH | Measurement; conditional |
| `crossSection` | enum | `FilletCrossSection` | CIRCULAR | CIRCULAR, CONIC, CURVATURE | Control; conditional |
| `radius` | quantity | `` | 0.005 |  | Radius; conditional |
| `nonCircularRadius` | quantity | `` | 0.005 |  | Radius; conditional |
| `width` | quantity | `` | 0.005 |  | Width; conditional |
| `rho` | quantity | `` | 0.5 |  | Rho; conditional |
| `magnitude` | quantity | `` | 0.5 |  | Magnitude; conditional |
| `defaultsChanged` | bool | `` | False |  | Defaults changed; conditional |
| `isAsymmetric` | bool | `` | False |  | Asymmetric; conditional |
| `otherRadius` | quantity | `` | 0.005 |  | Second radius; conditional |
| `flipAsymmetric` | bool | `` | False |  | Flip asymmetric; conditional |
| `isPartial` | bool | `` | False |  | Partial fillet; conditional |
| `startPartialType` | enum | `EndTypePartialFillet` | PERCENTAGE | PERCENTAGE, ENTITY, OFFSET | End type; conditional |
| `startPartialOffset` | quantity | `` | 0.005 |  | Start offset; conditional |
| `startPartialEntity` | query | `` |  |  | Select an entity or mate connector; conditional |
| `partialFirstEdgeTotalParameter` | quantity | `` | 0.01 |  | Start position; conditional |
| `partialOppositeParameter` | bool | `` | True |  | Opposite direction; conditional |
| `useTrimmedFirstBound` | bool | `` | False |  | Trim to face boundaries; conditional |
| `secondBound` | bool | `` | False |  | Second bound; conditional |
| `endPartialType` | enum | `EndTypePartialFillet` | PERCENTAGE | PERCENTAGE, ENTITY, OFFSET | End type; conditional |
| `endPartialOffset` | quantity | `` | 0.005 |  | End offset; conditional |
| `endPartialEntity` | query | `` |  |  | Select an entity or mate connector; conditional |
| `useTrimmedSecondBound` | bool | `` | False |  | Trim to face boundaries; conditional |
| `partialSecondEdgeTotalParameter` | quantity | `` | 0.99 |  | End position; conditional |
| `isVariable` | bool | `` | False |  | Variable fillet; conditional |
| `vertexSettings` | Array-2600 | `` |  |  | Vertices; conditional |
| `pointOnEdgeSettings` | Array-2600 | `` |  |  | Points on edges; conditional |
| `smoothTransition` | bool | `` | False |  | Smooth transition; conditional |
| `allowEdgeOverflow` | bool | `` | True |  | Allow edge overflow; conditional |
| `keepEdges` | query | `` |  |  | Edges to keep; conditional |
| `smoothCorners` | bool | `` | False |  | Smooth fillet corners; conditional |
| `smoothCornerExceptions` | query | `` |  |  | Corners to exclude; conditional |

Generated from the Part Studio `featurespecs` endpoint; regenerate with `python3 scripts/feature-specs.py <dump.json>`.
