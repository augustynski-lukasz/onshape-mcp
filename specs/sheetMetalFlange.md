# `sheetMetalFlange`

| parameterId | type | enumName | default | options | notes |
| --- | --- | --- | --- | --- | --- |
| `edges` | query | `` |  |  | Edges or side faces to flange |
| `flangeAlignment` | enum | `SMFlangeAlignment` | INNER | INNER, OUTER, MIDDLE, BEND | Flange alignment |
| `limitType` | enum | `SMFlangeBoundingType` | BLIND | BLIND, UP_TO_ENTITY, UP_TO_ENTITY_OFFSET | End type |
| `distance` | quantity | `` | 0.025 |  | Distance; conditional |
| `limitEntity` | query | `` |  |  | Up to entity; conditional |
| `offset` | quantity | `` | 0.025 |  | Offset; conditional |
| `oppositeOffsetDirection` | bool | `` | False |  | Opposite offset direction; conditional |
| `angleControlType` | enum | `SMFlangeAngleControlType` | BEND_ANGLE | BEND_ANGLE, ALIGN_GEOMETRY, ANGLE_FROM_DIRECTION | Angle control type |
| `oppositeDirection` | bool | `` | False |  | Opposite side |
| `bendAngle` | quantity | `` | 90 |  | Bend angle; conditional |
| `parallelEntity` | query | `` |  |  | Parallel to; conditional |
| `directionEntity` | query | `` |  |  | Direction; conditional |
| `angleFromDirection` | quantity | `` | 90 |  | Angle; conditional |
| `angleFromDirectionOppositeAngle` | bool | `` | False |  | Opposite angle; conditional |
| `autoMiter` | bool | `` | True |  | Automatic miter |
| `miterAngle` | quantity | `` | 45 |  | Miter angle; conditional |
| `useDefaultRadius` | bool | `` | True |  | Use model bend radius |
| `bendRadius` | quantity | `` | 0.0023 |  | Bend radius; conditional |
| `isPartialFlange` | bool | `` | False |  | Partial flange |
| `chainType` | enum | `SMPartialFlangeChainType` | PER_EDGE | PER_EDGE, PER_CHAIN | Chain type; conditional |
| `flipFlangeBounds` | bool | `` | False |  | Flip sides; conditional |
| `holdAdjacentEdges` | bool | `` | True |  | Hold adjacent edges; conditional |
| `firstBoundType` | enum | `SMFlangeBoundingType` | BLIND | BLIND, UP_TO_ENTITY, UP_TO_ENTITY_OFFSET | Bound type; conditional |
| `firstBoundOffset` | quantity | `` | 0.025 |  | Distance; conditional |
| `firstBoundingEntity` | query | `` |  |  | Up to entity; conditional |
| `firstBoundingEntityOffset` | quantity | `` | 0.025 |  | Distance; conditional |
| `firstBoundingEntityOppositeOffsetDirection` | bool | `` | False |  | Opposite offset direction; conditional |
| `hasSecondBound` | bool | `` | False |  | Second bound; conditional |
| `secondBoundType` | enum | `SMFlangeBoundingType` | BLIND | BLIND, UP_TO_ENTITY, UP_TO_ENTITY_OFFSET | Second bound type; conditional |
| `secondBoundOffset` | quantity | `` | 0.025 |  | Second distance; conditional |
| `secondBoundingEntity` | query | `` |  |  | Up to entity; conditional |
| `secondBoundingEntityOffset` | quantity | `` | 0.025 |  | Second distance; conditional |
| `secondBoundingEntityOppositeOffsetDirection` | bool | `` | False |  | Opposite offset direction; conditional |

Generated from the Part Studio `featurespecs` endpoint; regenerate with `python3 scripts/feature-specs.py <dump.json>`.
