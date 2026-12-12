# `sheetMetalMakeJoint`

| parameterId | type | default | options | notes |
| --- | --- | --- | --- | --- |
| `entities` | query |  |  | Edges or side faces to join |
| `joint` | enum | RIP | BEND, RIP | Joint type |
| `useDefaultRadius` | bool | True |  | Use model bend radius; conditional |
| `radius` | quantity | 0.0023 |  | Bend radius; conditional |
| `jointType` | enum | EDGE | EDGE, BUTT, BUTT2 | Joint style; conditional |

Generated from the Part Studio `featurespecs` endpoint; regenerate with `python3 scripts/feature-specs.py <dump.json>`.
