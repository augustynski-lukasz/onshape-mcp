# `externalThread`

| parameterId | type | enumName | default | options | notes |
| --- | --- | --- | --- | --- | --- |
| `entities` | query | `` |  |  | Cylinder edges |
| `branchOfStandard` | LookupTablePath-761 | `` | {'standard': 'ANSI', 'size': '1/4', 'pitch': '20 tpi'} |  | Standard |
| `depthType` | enum | `DepthType` | Blind | Blind, UpToNext | End type |
| `threadDepth` | quantity | `` | 10 |  | Length; conditional |
| `addChamfer` | bool | `` | False |  | Add chamfer |
| `chamferWidth` | quantity | `` | 0.005 |  | Length; conditional |
| `chamferAngle` | quantity | `` | 30 |  | Angle; conditional |
| `addUndercut` | bool | `` | False |  | Add undercut |
| `undercutDiameter` | quantity | `` | 0.025 |  | Diameter; conditional |
| `undercutLength` | quantity | `` | 0.025 |  | Length; conditional |
| `splitFace` | bool | `` | True |  | Split face; conditional |

Generated from the Part Studio `featurespecs` endpoint; regenerate with `python3 scripts/feature-specs.py <dump.json>`.
