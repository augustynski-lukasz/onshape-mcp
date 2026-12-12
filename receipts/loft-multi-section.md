# Build a multi-section loft that actually produces a body

applies_to: generic
tools: onshape_offset_plane, onshape_create_sketch, onshape_loft, onshape_measure, onshape_get_sketch_info
requires: one sketch per station, all in the same Part Studio element

## When to use / not use

- Use when a shape is defined by 3 or more cross-sections.
- Two sections always work; if you can express the part with two, do that first (`loft` never
  fails on a pair).

## Procedure

1. Build every section with the **same number of edges** and the **same winding**: closed profile,
   counter-clockwise, vertex 0 at the extreme +u point, centred on the span axis
   (`sketch-closed-profile.md` has the entity payloads).
2. Place them with `onshape_offset_plane` (`base_plane: "Right"`, `offset: <x>`); one sketch per
   plane.
3. `onshape_loft`:
   ```json
   {"doc": "<did>", "ws": "<ws>", "elem": "<eid>",
    "sections": ["<sketch fid 1>", "<sketch fid 2>", "…"], "op": "NEW", "validate": false}
   ```
4. `onshape_measure` immediately — this is the only reliable success signal.

## Parameters

| Name | Typical | Effect | Failure if wrong |
| --- | --- | --- | --- |
| section count | 2–5 | more sections = better shape control, more failure modes | 7 sections with mixed shapes fail |
| pitch step between neighbours | ≤ 13° for 700 mm spacing, ≤ 26° only over long spans | how much twist one section absorbs | surface self-intersects, `bodies: 0` |
| section shape | all curves, or all superellipse + curves | the loft has to match edges | a polyline rectangle kills the chain |

## Rules measured against a live Part Studio

1. Two sections: always succeeds (rect→aerofoil, rect→rect, curve→curve).
2. A polyline rectangle **at the end** of a 3+ section chain: fails silently (`bodies: 0`).
3. A polyline rectangle **in the middle** of a 5-section chain: succeeds. Seven sections: fails.
4. A polyline rectangle carries ~50 collinear vertex triples; the loft then gets zero-curvature
   strips. Replace it with a superellipse `|x/a|^n + |y/b|^n = 1` with n≈6 (0 collinear triples).
5. Big twist between neighbours self-intersects: 26° over 350 mm fails, 13° over 700 mm works.

## Verify

`onshape_measure` → `bodies == 1` and the bbox spans all stations. If `bodies == 0`, do not retry
the same input; change a rule above.

## Failure modes

| Symptom | Cause | Fix |
| --- | --- | --- |
| `isError: null`, `bodies: 0` | section mismatch or self-intersection | equal edge counts, same winding, smaller twist step |
| half the surface twisted ("bottom joins top") | winding/phase differs between sections | force CCW and put vertex 0 at the extreme +u point |
| body present but with a crease | two sections overlap or are identical | remove the duplicate station |
| feature in ERROR after edit | a section was moved off its plane | re-create the sketch instead of editing coordinates |

## Reference run

5 sections (curve/curve/superellipse/curve/curve), pitch ≤13°, half model then pattern then union:
bodies=1, bbox=2000 × 264.95 × 100.16 mm, volume=15.18 L. 7 sections with a polyline rectangle:
bodies=0.
