# `sheetMetalHem`

| parameterId | type | enumName | default | options | notes |
| --- | --- | --- | --- | --- | --- |
| `edges` | query | `` |  |  | Edges or side faces to hem |
| `hemType` | enum | `SMHemType` | STRAIGHT | STRAIGHT, ROLLED, TEAR_DROP | Hem type |
| `oppositeDirection` | bool | `` | False |  | Opposite direction |
| `useMinimalGapForStraight` | bool | `` | True |  | Flattened; conditional |
| `innerRadius` | quantity | `` | 0.0023 |  | Inner radius; conditional |
| `useMinimalGapForTipGap` | bool | `` | True |  | Use minimal gap; conditional |
| `tipGap` | quantity | `` | 2e-05 |  | Gap; conditional |
| `angle` | quantity | `` | 270 |  | Angle; conditional |
| `length` | quantity | `` | 0.0125 |  | Total length; conditional |
| `hemAlignment` | enum | `SMHemAlignment` | OUTER | OUTER, IN_PLACE | Hem alignment |
| `hemCornerType` | enum | `SMHemCornerType` | SIMPLE | SIMPLE, CLOSED | Corner type |

Generated from the Part Studio `featurespecs` endpoint; regenerate with `python3 scripts/feature-specs.py <dump.json>`.
