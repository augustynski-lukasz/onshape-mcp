# Feature specs

One markdown file per native Part Studio feature, generated from Onshape's own `featurespecs`
endpoint. **Read the file for a feature before writing its payload** — it already carries everything
a payload needs: every `parameterId`, its type, its default, the allowed enum values, and whether the
parameter only applies in some configurations.

`INDEX.md` lists all 97 feature types the endpoint returned in this document's Part Studio.

## Why this exists

The endpoint answers with a single blob of tens of megabytes. That is unusable in a conversation, yet
it is the only authoritative source for feature payloads. Two tools and one script turn it into
something readable:

- `onshape_list_feature_types` — the sorted list of feature types available in a Part Studio,
- `onshape_describe_feature` — the compact parameter table for one type, fetched live,
- `scripts/feature-specs.py` — writes this directory from a saved dump.

## Regenerate

```bash
# 1. One call returns a spill file path when the response is large:
#    onshape_get_feature_specs -> {"ok": true, "saved_to": "/path/to/dump.json", ...}
# 2. Reduce it:
python3 scripts/feature-specs.py /path/to/dump.json --out specs
# only some types:
python3 scripts/feature-specs.py /path/to/dump.json --out specs --only sweep,helix,loft
```

## Reading a spec

| Column | Meaning |
| --- | --- |
| `parameterId` | the exact key to put in the payload |
| `type` | `enum`, `bool`, `quantity`, `query`, `array`, `string`, `expression` |
| `enumName` | the enum name the payload must carry — it is not always the obvious one (`loft.startCondition` is `LoftEndDerivativeType`) |
| `default` | Onshape's own default, copied into the spec as `defaultValue` |
| `options` | for enums, the complete set of accepted values |
| `notes` | human parameter name, plus `conditional` when a `visibilityCondition` exists |

A parameter marked `conditional` only applies when some other parameter selects it — e.g. `turns`
matters only with `twistType: TURNS`. Writing it unconditionally is harmless; writing a *wrong* enum
value is not, because the whole feature call is rejected with "does not match its feature spec".

## Example: sweep twist, taken from `sweep.md`

```
hasTwist   bool  False
twistType  enum  TURNS   TURNS, ANGLE, PITCH
turns      quantity 1
angle      quantity 0
pitch      quantity 0.025
ccw        bool  False
```

`ONSHAPE_LENGTH_UNIT` converts `pitch` on the way in, so in mm mode a payload value of `25` means
25 mm per revolution.
