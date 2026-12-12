# Emboss or deboss with the native wrap

layer: app
applies_to: generic
tools: onshape_sketch_rectangle, onshape_extrude, onshape_wrap, onshape_get_body_details, onshape_measure
requires: a target face (usually curved) and a flat source pattern near it
depends_on: ref-feature-payload-skeletons

## Status

Payload verified against a working public document (`07d746e9…`), tool built, **no measured run
yet**: the one live attempt was accepted and changed nothing (283 743 mm³ before and after), which is
the silent-no-op signature in `ref-selection-queries.md`. Do not treat it as working until a build
changes the volume.

## When to use / not to use

- Use when: a logo, grip pattern or text plate has to sit on a curved surface.
- Do not use when: the pattern can be extruded through the surface — a plain `op=REMOVE` extrude is
  simpler and always works.

## Procedure

1. Build the **source** as flat faces: extrude the pattern a little way off the target surface, then
   take the face that will be wrapped.
2. `onshape_get_body_details` → source face ids and the **destination** face id (the curved one).
3. `onshape_wrap`:
   ```json
   {"source": ["JKW"], "destination": ["JHC"], "op": "REMOVE", "thickness": 2,
    "result_type": "solid", "opposite_direction": false, "name": "emboss"}
   ```
   `ADD` builds up material, `REMOVE` cuts into the surface, `NEW` creates a separate body.
4. `onshape_measure` — the volume must move by roughly the pattern volume, and the target body's bbox
   must not grow.

## Parameters

| Name | Typical | Effect | Failure if wrong |
| --- | --- | --- | --- |
| `source` | one or more faces | what gets wrapped | a source that is not flat gives an error |
| `destination` | one face | where it lands | a planar destination makes the wrap a copy |
| `op` | `ADD` / `REMOVE` | build up or cut in | `REMOVE` on a thin wall can cut through |
| `thickness` | 1–2 mm | depth of the emboss | 0 gives a zero-depth no-op |
| `angle` / `u_shift` / `v_shift` | 0 | placement of the pattern | the pattern lands in the wrong place but still succeeds |
| `opposite_direction` | false | which side of the face | the emboss goes inside the material |

## Verify

1. `onshape_measure` → volume changes; bbox of the target unchanged (an emboss must not grow the
   body).
2. `onshape_get_body_details` → the destination face gains faces (the wrapped walls).
3. If the volume did not move, read the stored feature's `source`/`destination` queries back: an
   empty `deterministicIds` means the selection did not resolve (`ref-selection-queries.md`).

## Failure modes

| Symptom | Cause | Fix |
| --- | --- | --- |
| accepted, volume unchanged | source/destination query resolved to nothing, or thickness 0 | pass ids straight from `onshape_get_body_details`; set thickness |
| wrap ERROR | source is not a flat face, or it does not project onto the destination | flatten the source, or move it closer |
| cut goes through the wall | `thickness` larger than the wall | reduce it, or use `ADD` |
| pattern offset | anchors default to the face centre | set `angle`, `u_shift`, `v_shift` |

## Reference run

Cylinder Ø60 × 100 plus a 10 × 10 mm pad touching it, source = the pad's inner face (`JKW`),
destination = the cylinder's lateral face (`JHC`), `op=REMOVE`, `thickness 2`:
accepted (`creationApplied: true`), **volume unchanged at 283 743 mm³**, 2 bodies. This is the
observed state; the recipe is not proven until that number moves.
