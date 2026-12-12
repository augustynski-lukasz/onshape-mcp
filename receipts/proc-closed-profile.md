# Produce a closed profile from curves

layer: proc
applies_to: generic
tools: onshape_offset_plane, onshape_create_sketch, onshape_extrude, onshape_get_sketch_info, onshape_measure
requires: Part Studio element id (`elem`); optional target plane
depends_on: ref-shape-encodings, ref-sketch-entity-payloads

## When to use / not use

- Use when the profile will be extruded or used as a loft section and has curvature.
- Not for a shape that really is a polygon — a polyline is fine there and cheaper.

## Procedure

1. If the section is not on a default plane:
   `onshape_offset_plane {base_plane: "Right", offset: <x>}` → keep `result.featureId`.
   Negative offsets are accepted (the tool emits `oppositeDirection`).
2. `onshape_create_sketch` with the entity payloads from `ref-sketch-entity-payloads.md`:
   ```json
   {"doc": "<did>", "ws": "<ws>", "elem": "<eid>",
    "plane": "Right", "plane_feature": "<offset plane fid>",
    "entities": [{"type": "conic", "points": [[-80,0],[0,32],[80,0]], "rho": 0.5},
                 {"type": "conic", "points": [[80,0],[0,-24],[-80,0]], "rho": 0.5}],
    "constraints": [{"type": "coincident", "first": "e0.end", "second": "e1.start"},
                    {"type": "coincident", "first": "e1.end", "second": "e0.start"}],
    "validate": false}
   ```
3. `onshape_get_sketch_info` on the element; require the entry for this sketch to report
   `sketchSolveStatus` of `UNDERDEFINED` or `FULLY_DEFINED`.
4. `onshape_extrude {sketch: "<fid>", depth: <d>, op: "NEW"}` as a smoke test.
5. `onshape_measure`; success is `bodies == 1`.

## Parameters

| Name | Typical | Effect | Failure if wrong |
| --- | --- | --- | --- |
| curves per section | constant across sections | loft compatibility | `bodies: 0` |
| pitch | rotate the *points*, not the sketch | twist angle | rotation about the wrong origin |
| `rho` / control-point offset | per `ref-sketch-entity-payloads.md` | realised thickness | section too thin or folded |

## Verify

`sketchSolveStatus != OVERDEFINED`, then `measure.bodies == 1` and a bbox matching the intended
outline. `isError: null` proves nothing.

## Failure modes

| Symptom | Cause | Fix |
| --- | --- | --- |
| `bodies: 0` | loop open | add `coincident` relations between consecutive endpoints |
| `OVERDEFINED` | conflicting relations | drop redundant ones; do not use `type: "spline"` |
| edge count differs from the other sections | wrong number of curves | rebuild with the same count |

## Reference run

Two conics + coincident → extrude 40: bodies=1, bbox 160 × 40 × 16 mm, 68 267 mm³.
