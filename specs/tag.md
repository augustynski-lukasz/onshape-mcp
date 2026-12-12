# `tag`

| parameterId | type | enumName | default | options | notes |
| --- | --- | --- | --- | --- | --- |
| `tagPurpose` | enum | `TagPurpose` | FRAME | FRAME, FORM, PCB_HOLES, STANDARD_CONTENT | Tag purpose |
| `sketch` | FeatureList-703 | `` |  |  | Sketch profile; conditional |
| `alignmentPoints` | query | `` |  |  | Sketch points; conditional |
| `standard` | String-175 | `` |  |  | Standard; conditional |
| `description` | String-175 | `` |  |  | Description; conditional |
| `additionalColumns` | Array-2600 | `` |  |  | Additional columns; conditional |
| `showDefaultAlignmentPoints` | bool | `` | True |  | Show default points; conditional |
| `positivePart` | query | `` |  |  | Part to add; conditional |
| `negativePart` | query | `` |  |  | Part to remove; conditional |
| `flatFormSketch` | FeatureList-703 | `` |  |  | Sketch for flat view; conditional |
| `cSysMateConnector` | query | `` |  |  | Form origin mate connector; conditional |
| `pcbEntityType` | enum | `PcbEntityType` | HOLE | HOLE, CUTOUT | PCB entity type; conditional |
| `plated` | bool | `` | False |  | Plated; conditional |
| `basePlane` | query | `` |  |  | Base plane; conditional |
| `holes` | Array-2600 | `` |  |  | Holes; conditional |
| `standardContentPart` | query | `` |  |  | Standard content part; conditional |

Generated from the Part Studio `featurespecs` endpoint; regenerate with `python3 scripts/feature-specs.py <dump.json>`.
