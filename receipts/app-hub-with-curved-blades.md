# Build a rotating part: flat mounting flange plus curved blades, one solid

layer: app
applies_to: specific: a hub that must present a planar mounting face (bore + bolt circle) while its
blades are built from curves and merge into it
tools: onshape_sketch_circle, onshape_extrude, onshape_offset_plane, onshape_create_sketch, onshape_loft, onshape_circular_pattern, onshape_boolean_union, onshape_fillet, onshape_get_edges, onshape_measure
requires: arm length, hub diameter `R_hub` and thickness `T_hub`, bore radius, bolt circle radius decided first
depends_on: ref-shape-encodings, ref-hub-clearance, proc-closed-profile, proc-multi-section-loft, proc-radial-pattern

## When to use / not use

- Use for a part that looks machined at the flange: bore, bolt circle, flat face.
- Not when the hub should be a thickening of the lofted chain — that gives a lens hub with curved
  faces.

## Procedure

1. Hub as an extruded disc (its faces are planar by construction):
   ```json
   onshape_sketch_circle {"plane": "Top", "center": [0,0], "radius": <R_hub>}
   onshape_extrude {"sketch": "<hub fid>", "depth": <T_hub>, "end_type": "SYMMETRIC", "op": "NEW"}
   ```
2. Pick the root station so the root fits inside the disc — apply `ref-hub-clearance.md` with
   `T_hub/2` before choosing chord and pitch — and set `x_root < R_hub`.
3. Sections: `proc-closed-profile.md`, one per station, `onshape_offset_plane` from `Right`.
4. Loft: `proc-multi-section-loft.md`. Result: one body, separate from the hub.
5. Second blade: `proc-radial-pattern.md` (`type: "PART"`, axis = Z construction line).
6. `onshape_boolean_union`, then `onshape_fillet {feature: "<union fid>", radius: <0.04·T_hub>}`.
   If the render still shows a sharp intersection, fetch the edges with `onshape_get_edges` and pass
   them explicitly — a fillet on the union feature can be accepted without covering them.
7. Cut the bore and bolt circle last, on the flat face:
   circle sketch → `onshape_extrude {"op": "REMOVE", "end_type": "SYMMETRIC"}`; all bolt holes as
   circles in one sketch, one `REMOVE`.
8. `onshape_measure`.

## Parameters

| Name | Rule | Failure if wrong |
| --- | --- | --- |
| `R_hub` | ≥ 1.3 × largest root chord | root does not fit |
| `T_hub` | ≥ 2 × `z` from `ref-hub-clearance.md` | blade crosses the flange plane |
| `x_root` | ≈ 0.5 × `R_hub` | root tangent to the cylinder ⇒ union cannot merge |
| root pitch | solved from the clearance formula, not chosen first | protrusion |

## Verify

Two measurements: after the loft (`bodies == 1`, half envelope) and at the end
(`bodies == 1`, full envelope, `bbox.z == T_hub` exactly). `bbox.z` is the assertion that the flange
stayed flat; the bore and bolt circle must appear on that face in `shaded_view`.

## Failure modes

| Symptom | Cause | Fix |
| --- | --- | --- |
| `bodies: 3` after trimming | planar `REMOVE` over the hub footprint cut the blades | do not trim; fix root geometry |
| `bbox.z > T_hub` | root exceeds half thickness | apply `ref-hub-clearance.md` |
| union leaves 2+ bodies | root on the hub surface | smaller `x_root` |
| fillet accepted, edge still sharp | fillet targeted the union, not the intersection edges | pass edges from `onshape_get_edges` |

## Reference run

Hub Ø260 × 100; four Bézier sections at x = 70/250/600/1000, pitch 16°/14°/10°/6°; pattern 2×;
union; fillet R10; bore Ø20 + 6 × Ø10: bodies=1, bbox 2000 × 260 × 100.0000 mm, volume 12.41 L,
STL 475 kB. Conic sections on the same skeleton: 12.25 L, STL 446 kB.
