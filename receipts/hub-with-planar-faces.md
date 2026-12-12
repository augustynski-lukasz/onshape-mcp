# Rotating part with a flat mounting flange and curved blades

applies_to: specific: a hub that must carry a planar mounting face (bore + bolt circle) while its
blades are built from curves and merge into it as one solid
tools: onshape_sketch_circle, onshape_extrude, onshape_offset_plane, onshape_create_sketch, onshape_loft, onshape_circular_pattern, onshape_boolean_union, onshape_fillet, onshape_measure
requires: arm length, hub diameter and thickness, bore and bolt circle decided up front

## When to use / not use

- Use when the part has a machined-looking flange: bore, bolt circle, flat face.
- Do not use when the hub should be a thickening of the lofted chain — that produces a lens-shaped
  hub whose faces are curved (`loft-multi-section.md`).

## Procedure

1. Hub as an extruded disc — its two faces are planar by construction:
   ```json
   onshape_sketch_circle {"plane": "Top", "center": [0,0], "radius": <R_hub>}
   onshape_extrude {"sketch": "<hub fid>", "depth": <T_hub>, "end_type": "SYMMETRIC", "op": "NEW"}
   ```
2. Blade sections on planes offset from `Right`, with the **root inside the disc** (`x_root < R_hub`):
   `onshape_offset_plane {"base_plane": "Right", "offset": <x>}` then `onshape_create_sketch` per
   station (see `sketch-closed-profile.md` for entity payloads).
3. `onshape_loft {"sections": [...], "op": "NEW"}` → one body, separate from the hub.
4. `onshape_circular_pattern {"type": "PART", "count": 2, ...}` — see
   `pattern-a-body-about-an-axis.md`.
5. `onshape_boolean_union` then `onshape_fillet {"feature": "<union fid>", "radius": <r>}`.
6. Only now cut the bore and the bolt circle, on the flat face:
   `onshape_sketch_circle {"plane": "Top", "radius": <r_bore>}` + `onshape_extrude {"op": "REMOVE", "end_type": "SYMMETRIC"}`;
   bolt holes as circles in one sketch, one `REMOVE` extrude.

## Parameters

| Name | Rule | Failure if wrong |
| --- | --- | --- |
| `R_hub` | ≥ 1.3 × largest root chord | root section does not fit inside the disc |
| `T_hub` | ≥ 2 × root z-extent (formula below) | blade pokes through the mounting face |
| `x_root` | ≈ 0.5 × `R_hub` | root on the cylinder surface ⇒ union cannot merge |
| root chord `c`, thickness `t`, pitch `θ` | `z = sqrt((c/2·sinθ)² + (t·cosθ)²) ≤ T_hub/2` | blade crosses the flange plane |

Measured: `c=220, θ=26°` → 52 mm against `T_hub/2 = 50` (2 mm proud, loft bulge took it to 53.4);
`c=210, θ=16°` → exactly 50.0 mm.

## Verify

`onshape_measure` twice: after the loft (`bodies == 1`, half envelope) and at the end
(`bodies == 1`, full envelope, `bbox.z == T_hub` exactly). The z bound is the assertion that the
flange stayed flat.

## Failure modes

| Symptom | Cause | Fix |
| --- | --- | --- |
| `bodies: 3` after trimming | a planar `REMOVE` cut over the hub footprint sliced the blade roots | do not flatten afterwards; reduce root pitch/chord instead |
| `bbox.z` larger than `T_hub` | root z-extent exceeds the half thickness | lower root pitch or chord per the formula |
| union leaves 2+ bodies | root lies exactly on the hub surface (tangent contact) | move the root inside (`x_root` smaller) |
| fillet accepted but edge still sharp | fillet applied to the union feature, not the intersection edges | pick edges with `onshape_get_edges` and pass them explicitly |

## Reference run

Hub Ø260 × 100; four Bézier sections at x = 70/250/600/1000, pitch 16°/14°/10°/6°; pattern 2×;
union; fillet R10; bore Ø20 + 6 × Ø10: bodies=1, bbox 2000 × 260 × 100.0000 mm, volume 12.41 L.
