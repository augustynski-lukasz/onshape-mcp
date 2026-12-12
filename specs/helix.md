# `helix`

| parameterId | type | enumName | default | options | notes |
| --- | --- | --- | --- | --- | --- |
| `initEntities` | query | `` |  |  | Initial Entities |
| `axisType` | enum | `AxisType` | SURFACE | SURFACE, AXIS, CIRCLE | Helix axis type |
| `entities` | query | `` |  |  | Conical or cylindrical face; conditional |
| `axis` | query | `` |  |  | Helix axis; conditional |
| `edge` | query | `` |  |  | Circular edge; conditional |
| `pathType` | enum | `PathType` | TURNS | TURNS, PITCH, TURNS_PITCH | Input type |
| `oppositeDirection` | bool | `` | False |  | Opposite direction |
| `startType` | enum | `StartType` | START_ANGLE | START_ANGLE, START_POINT | Start condition |
| `oppositeOrigin` | bool | `` | False |  | Opposite origin; conditional |
| `startAngle` | quantity | `` | 0 |  | Start angle; conditional |
| `startRadius` | quantity | `` | 0.025 |  | Start radius; conditional |
| `startPoint` | query | `` |  |  | Start point; conditional |
| `endType` | enum | `EndType` | HEIGHT | HEIGHT, END_POINT | End condition; conditional |
| `height` | quantity | `` | 0.025 |  | Height; conditional |
| `endRadToggle` | bool | `` | False |  | End radius; conditional |
| `endRadius` | quantity | `` | 0.025 |  | End radius; conditional |
| `endPoint` | query | `` |  |  | End point; conditional |
| `revolutions` | quantity | `` | 4 |  | Target revolutions; conditional |
| `actualRevolutions` | quantity | `` | 4 |  | Computed revolutions; conditional |
| `roundUpTurns` | bool | `` | False |  | Flip rounding; conditional |
| `helicalPitch` | quantity | `` | 0.025 |  | Target pitch; conditional |
| `actualPitch` | quantity | `` | 0.025 |  | Computed pitch; conditional |
| `roundUpPitch` | bool | `` | False |  | Flip rounding; conditional |
| `handedness` | enum | `Direction` | CW | CW, CCW | Handedness |
| `showStartEndProfiles` | bool | `` | False |  | Show start and end profiles |

Generated from the Part Studio `featurespecs` endpoint; regenerate with `python3 scripts/feature-specs.py <dump.json>`.
