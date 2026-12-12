# Build an enclosure: shell, fillet, then split for the lid

layer: app
applies_to: generic
tools: onshape_sketch_rectangle, onshape_extrude, onshape_get_body_details, onshape_shell, onshape_fillet, onshape_offset_plane, onshape_split, onshape_measure
requires: nothing beyond a Part Studio
depends_on: proc-split-bodies

## When to use / not to use

- Use when: a hollow box with an open face, rounded outer corners and a separate lid is needed.
- Do not use when: the part is a solid block (`onshape_extrude` + `onshape_fillet` is enough).

## Procedure

1. Sketch the outer footprint and extrude it:
   ```json
   {"plane": "Front", "corner1": [-60, -40], "corner2": [60, 40], "name": "box"}
   ```
   then `onshape_extrude` with `depth: 40`. Onshape's `Front` plane is the XZ plane, so the box comes
   out as X × Y × Z = 120 × 40 × 80.
2. `onshape_get_body_details` → find the face to leave **open**: the planar face at the far end of the
   extrusion (here `minCorner.y == -0.04`).
3. `onshape_shell` with that face id and `thickness: 2`. The shell removes the selected face and
   hollows the body.
4. `onshape_get_body_details` → collect the four **line** edges that run along the extrusion direction
   and `onshape_fillet` them at R5. (The body has 24 line edges; only the outer verticals are wanted,
   so pick by their bounding box if the count alone is ambiguous.)
5. For a lid: `onshape_offset_plane` at mid-height, then `onshape_split` with `tool_feature` set to
   that plane (`proc-split-bodies.md`).

## Parameters

| Name | Typical | Effect | Failure if wrong |
| --- | --- | --- | --- |
| `depth` | 40 mm | extrusion length | the shell volume scales linearly with it |
| `thickness` | 2 mm | wall thickness | 0 fails; ≥ half the smallest dimension collapses the cavity |
| open face | the far cap | which side stays open | selecting a side face opens the box sideways |
| fillet radius | 5 mm | outer corners | larger than the wall thickness can break the shell's inner corner |
| split plane | mid-height | separates lid from base | a plane outside the body does nothing (silently) |

## Verify

1. Solid box: volume = `X · Y · Z` — 120 · 40 · 80 = **384 000 mm³**.
2. After `shell`: volume = outer − cavity = `120·40·80 − (120−2·t)(40−t)(80−2·t)`; for t = 2 that is
   **48 992 mm³**. A different number means the open face or the thickness was not what you think.
3. After the fillet the volume drops slightly and the bbox stays identical (the fillet is inset):
   measured **48 134 mm³**, bbox 120 × 40 × 80 unchanged.
4. Bodies stay **1** until the split; after the split it must be 2.

## Failure modes

| Symptom | Cause | Fix |
| --- | --- | --- |
| shell volume equals the solid | no face passed, so nothing was removed | pass the open face id |
| shell ERROR | thickness larger than half the smallest wall | reduce thickness |
| volume between the two numbers | the open face was a side, not the far cap | pick the face whose box matches the far plane |
| fillet changes the bbox | the wrong edges were selected | filter edges by bbox, not by count |
| split leaves 1 body | the plane lies outside the body, or the tool was given as a bare id | check the plane offset sign; pass `tool_feature` |

## Reference run

120 × 40 × 80 box, shell 2 mm with the far cap open, R5 on four outer verticals:

| step | bodies | volume | bbox |
| --- | --- | --- | --- |
| extrude | 1 | **384 000 mm³** | 120 × 40 × 80 |
| shell (open top, 2 mm) | 1 | **48 992 mm³** | 120 × 40 × 80 |
| fillet R5 ×4 | 1 | **48 134 mm³** | 120 × 40 × 80 |

The split into lid and base is **not** part of this measured run: the API hit its rate limit before
it could be re-verified here. The mechanism itself is verified separately on a solid box
(`proc-split-bodies.md`: one body → two, volume unchanged).
