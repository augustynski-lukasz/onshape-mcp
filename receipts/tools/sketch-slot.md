# sketch slot — a straight slot as one closed profile

layer: tool
applies_to: generic
spec: ../specs/newSketch.md
verified: no — geometry is unit-tested; the live sketch has not been created yet (features bucket blocked)
tools: onshape_sketch_slot
requires: nothing

## When to use / not use

- Use when: a hole has to allow adjustment, or a cable has to pass through a rounded opening.
- Use cases:
  - Bolt slot for adjustment: M8 screw, 9 × 30 slot
  - Cable or hose pass-through in a sheet panel
  - Slider track in a printed mechanism
  - Vent slot in an enclosure wall
  - Keyhole or hanger slot
- Do not use when: the opening is round (circle) or rectangular with sharp corners (rectangle).

## Minimal call

```json
{"doc": "<did>", "ws": "<ws>", "elem": "<eid>", "name": "M8 slot",
 "length": 30, "width": 9, "mode": "overall", "centered": true}
```

## What matters

| Parameter | Typical | Effect | Wrong value |
| --- | --- | --- | --- |
| `length` + `mode` | overall 30 | **overall** length, or **centre-to-centre** between the arc centres | mixing the two makes the slot one width longer or shorter than the drawing |
| `width` | 9 mm | the diameter of both end arcs and the gap between the lines | width ≥ overall length leaves no straight section |
| `centered` | true | centres the slot on the sketch origin | false starts at x = 0 |
| entities | 4 | two lines + two semicircles, tangent and equal | three entities means an arc pairing was dropped |

## Verify

`area = width · (overall − width) + π · (width/2)²`.
For 30 × 9: 9 · 21 + π · 20.25 = **252.6 mm²**, and the bbox is 30 × 9. Extruded 5 mm: 1 263 mm³.

## Failure modes

| Symptom | Cause | Fix |
| --- | --- | --- |
| slot one width too long | `length` given as centre-to-centre but `mode` left at overall | set `mode: "center_to_center"` |
| profile does not close | an arc pair swapped | the builder pairs start/end itself; if hand-writing, follow `ref-sketch-fillet-encoding.md` |
| arcs bulge the wrong way | start/end angles | left arc 90→270, right arc 270→90 |

## Related

- `../ref-sketch-tools.md` — coverage of the sketch toolbar
- `../tools/extrude.md` — turning the slot into a cut
