# wrap — project faces onto a curved surface

layer: tool
applies_to: generic
spec: ../specs/wrap.md
verified: no — payload builds and regenerates OK, but no measured run has changed geometry yet
tools: onshape_wrap
requires: source faces (or curves) and a destination face, usually cylindrical

## When to use / not use

- Use when: a flat pattern has to land on a curved surface — emboss, deboss, or a shoe that wraps a
  cylinder.
- Use cases:
  - Text or a logo embossed on a round body
  - Knurl or grip pattern wrapped around a knob
  - Label recess on a bottle or a cap
  - Flat tread pattern wrapped onto a tyre-like surface
  - Weld seam or rib wrapped around a tube
- Do not use when: both surfaces are planar (extrude a sketch), or the pattern is a real thread
  (`externalThread`).

## Minimal call

```json
{"doc": "<did>", "ws": "<ws>", "elem": "<eid>", "name": "emboss",
 "source": ["<flatFaceId>"], "destination": ["<cylinderFaceId>"],
 "op": "ADD", "result_type": "solid", "thickness": 2, "scope": true}
```

## What matters

| Parameter | Typical | Effect | Wrong value |
| --- | --- | --- | --- |
| `scope` | true | merge the result with the bodies it touches | **false leaves an ADD/REMOVE wrap with no target body: accepted, nothing changes** |
| `result_type` | solid | surface wraps curves instead of faces | surface results are sheet bodies, invisible to `measure` |
| `thickness` | 1–3 mm | depth of the emboss/deboss | 0 makes a coincident surface |
| `source` | a planar face | what gets projected | a face tangent to the destination gives a zero-length wrap |

## Verify

An ADD wrap must raise the volume by roughly `source area × thickness`; a REMOVE must lower it by the
same. If the volume is unchanged and the feature says OK, the wrap had no target body — check `scope`
first, then whether the source is tangent to the destination.

A surface wrap shows up only as a **sheet body**:
`qBodyType(qCreatedBy(makeId(fid), EntityType.BODY), BodyType.SHEET)`.

## Failure modes

| Symptom | Cause | Fix |
| --- | --- | --- |
| OK, volume unchanged | `defaultScope: false`, no `booleanScope` | `scope: true` |
| nothing visible at all | the result is a surface | `result_type: solid`, or count sheet bodies |
| source/destination rejected | source is a solid body, not a face | pass face ids from `bodydetails` |
| wrap runs off the part | the source sits outside the destination's extent | `trim: true`, or move the source |

## Related

- `../specs/wrap.md`
- `../ref-feature-payload-skeletons.md` — silent no-ops
- `../app-emboss-with-wrap.md`
