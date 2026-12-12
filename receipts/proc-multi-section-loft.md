# Loft a chain of sections into one body

layer: proc
applies_to: generic
tools: onshape_offset_plane, onshape_create_sketch, onshape_loft, onshape_measure
requires: one sketch per station, same Part Studio element
depends_on: ref-shape-encodings, ref-loft-section-rules, proc-closed-profile

## When to use / not use

- Use when the shape is defined by 3+ cross-sections, all of them already valid closed profiles.
- If two sections suffice, use two: they never fail.

## Procedure

1. Apply every rule in `ref-loft-section-rules.md` **before** creating geometry — they are the
   difference between one body and `bodies: 0`.
2. Build each section with `proc-closed-profile.md`, one plane per station:
   `onshape_offset_plane {base_plane: "Right", offset: <x>}`.
3. `onshape_loft`:
   ```json
   {"doc": "<did>", "ws": "<ws>", "elem": "<eid>",
    "sections": ["<fid 1>", "<fid 2>", "…"], "op": "NEW", "validate": false}
   ```
4. `onshape_measure` immediately.

## Parameters

| Name | Typical | Effect | Failure if wrong |
| --- | --- | --- | --- |
| section count | 2–5 | shape control vs failure surface | ≥7 with mixed shapes fails |
| pitch step | ≤13° per 700 mm | twist per section | self-intersection |
| section family | one shape family for all sections | edge matching | polyline rectangle anywhere in 3+ chain |

## Verify

`measure.bodies == 1` and a bbox spanning every station. On failure, change a rule from
`ref-loft-section-rules.md`; do not resend the same payload.

## Failure modes

| Symptom | Cause | Fix |
| --- | --- | --- |
| `isError: null`, `bodies: 0` | a rule was violated | redesign per the reference |
| twisted half-surface | winding/phase mismatch | force CCW, vertex 0 at extreme +u |
| crease | two sections coincide | drop the duplicate |

## Reference run

Five sections (curve/curve/superellipse/curve/curve), pitch ≤13°: bodies=1,
bbox 2000 × 264.95 × 100.16 mm, 15.18 L.
