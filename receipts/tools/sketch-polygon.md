# sketch polygon — a regular polygon as one closed profile

layer: tool
applies_to: generic
spec: ../specs/newSketch.md
verified: no — geometry is unit-tested; the live sketch has not been created yet (features bucket blocked)
tools: onshape_sketch_polygon
requires: nothing

## When to use / not use

- Use when: the shape is regular — equal sides around one centre.
- Use cases:
  - Hex boss or hex recess for a nut
  - Hex bar end so a spanner can grip it
  - Lightening hole with flats
  - Gear or pulley blank (then pattern teeth on it)
  - Socket for a printed knob
- Do not use when: the sides differ (draw the lines) or the shape is round with flats only at two
  places (rectangle + chamfer).

## Minimal call

```json
{"doc": "<did>", "ws": "<ws>", "elem": "<eid>", "name": "hex 24",
 "sides": 6, "radius": 12, "circumscribed": true}
```

## What matters

| Parameter | Typical | Effect | Wrong value |
| --- | --- | --- | --- |
| `sides` | 3–8 | one line per side | fewer than 3 is rejected |
| `radius` | 12 | **vertex** radius by default; with `circumscribed: true` it is the apothem | quoting 12 across flats but sending it as vertex radius makes the hex 13.9 across flats |
| `rotation` | 0 or 30 | angle of the first vertex | a hex nut wants a flat on top: rotate by 30° for a 6-sided polygon that starts on +X |
| constraints | n−1 EQUAL | keeps the polygon regular when a side is edited | a missing EQUAL lets one side drift |

## Verify

`area = ½ · n · R² · sin(2π/n)` for vertex radius R.
Hex with R = 12: ½ · 6 · 144 · sin(60°) = **748.2 mm²**; the across-flats size is `2 · R · cos(30°)` =
20.78 mm. For a 24 mm across-flats nut use `circumscribed: true, radius: 12`.

## Failure modes

| Symptom | Cause | Fix |
| --- | --- | --- |
| hex too large across flats | vertex radius used where across-flats was meant | `circumscribed: true` |
| flat not on top | rotation of the first vertex | `rotation: 30` for six sides |
| sides not equal after an edit | EQUAL relations missing | rebuild with this tool, not with loose lines |

## Related

- `../ref-sketch-tools.md`
- `../tools/extrude.md`
