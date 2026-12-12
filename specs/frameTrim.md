# `frameTrim`

| parameterId | type | enumName | default | options | notes |
| --- | --- | --- | --- | --- | --- |
| `trimType` | enum | `FrameTrimType` | GROUP | GROUP, FACE | Trim Type |
| `frameGroups` | Array-2600 | `` |  |  | Frame groups; conditional |
| `targets` | query | `` |  |  | Parts to trim; conditional |
| `tool` | query | `` |  |  | Face to trim to; conditional |
| `flipTrim` | bool | `` | False |  | Opposite side; conditional |
| `useToolExtents` | bool | `` | False |  | Trim to face boundaries; conditional |

Generated from the Part Studio `featurespecs` endpoint; regenerate with `python3 scripts/feature-specs.py <dump.json>`.
