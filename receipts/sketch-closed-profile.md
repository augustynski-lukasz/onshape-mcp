# Build a closed sketch profile out of curves

applies_to: generic
tools: onshape_offset_plane, onshape_create_sketch, onshape_extrude, onshape_loft, onshape_get_sketch_info, onshape_measure
requires: Part Studio element id (`elem`); a plane (default `Front`/`Top`/`Right`) or an offset plane id

## When to use / not use

- Use when the profile must be smooth (leading edge, trailing edge, round outline) and will be
  extruded or used as a loft section.
- Do not use a polyline for a curve that has curvature; see `loft-multi-section.md` for what a
  polyline does to a loft.

## Entity payloads

Pass these in `onshape_create_sketch.entities`. All lengths in the boundary unit (mm by default),
all angles in degrees, plus-Z/CW conventions are Onshape's own.

| `type` | Required fields | Geometry written | Notes |
| --- | --- | --- | --- |
| `line` | `start`, `end` | `BTCurveGeometryLine-117` | |
| `circle` | `center`, `radius` | `BTCurveGeometryCircle-115` | |
| `arc` | `center`, `radius`, `start_angle`, `end_angle` | `BTCurveGeometryCircle-115` + `startParam`/`endParam` in radians | |
| `ellipse` | `center`, `radius` (major semi-axis), `minor_radius`, optional `rotation` | `BTCurveGeometryEllipse-1189` | with `start_angle`/`end_angle` becomes an elliptical arc |
| `conic` | `points` = `[start, apex, end]`, `rho` | `BTCurveGeometryConic-2284` | `rho 0.5` reaches **half** the apex offset; `<0.5` elliptic, `>0.5` hyperbolic |
| `bezier` | `points` = 4 control points | `BTCurveGeometryControlPointSpline-2197`, `isBezier: true` | cubic; peak = **3/4** of the control-point offset |
| `bspline` | `points`, optional `degree`, `knots` | `BTCurveGeometrySpline-118` | knots generated when omitted |
| `point` | `center` | `BTMSketchPoint-158` | no region contribution |

`type: "spline"` (interpolated) is present but produces no region — see Failure modes.

## Procedure

1. If the section does not lie on a default plane:
   `onshape_offset_plane {base_plane: "Right", offset: <x>}` → take `result.featureId` as `plane_feature`.
   Negative offsets are accepted; the tool sends the sign as `oppositeDirection`.
2. `onshape_create_sketch`:
   ```json
   {"doc": "<did>", "ws": "<ws>", "elem": "<eid>",
    "plane": "Right", "plane_feature": "<offset plane featureId>",
    "entities": [{"type": "conic", "points": [[-80,0],[0,32],[80,0]], "rho": 0.5},
                 {"type": "conic", "points": [[80,0],[0,-24],[-80,0]], "rho": 0.5}],
    "constraints": [{"type": "coincident", "first": "e0.end", "second": "e1.start"},
                    {"type": "coincident", "first": "e1.end", "second": "e0.start"}],
    "validate": false}
   ```
   Entity ids are positional: `e0`, `e1`, …; their endpoints are `eN.start` / `eN.end`.
3. `onshape_get_sketch_info` → require `sketchSolveStatus == "UNDERDEFINED"` (or `FULLY_DEFINED`).
   `OVERDEFINED` means the profile will not form.
4. `onshape_extrude {sketch: "<sketch featureId>", depth: <d>, op: "NEW"}` as a smoke test, or use
   the sketch in `onshape_loft`.
5. `onshape_measure` → `bodies == 1`.

## Parameters

| Name | Typical | Effect | Failure if wrong |
| --- | --- | --- | --- |
| entity count per section | constant across all loft sections | loft matches edge to edge | `bodies: 0` |
| `rho` (conic) | 0.5 | shape fullness | extreme values fold the curve |
| Bézier control offset | `4/3 × wanted thickness` | realised thickness | thin or fat section |
| section rotation (pitch) | rotate the *points*, not the sketch | pitch angle | twist applied about the wrong origin |

## Verify

```json
["onshape_get_sketch_info", "onshape_extrude", "onshape_measure"]
```
Success: `sketchSolveStatus != OVERDEFINED`, then `measure.result.bodies == 1` and a bbox matching
the intended outline. `isError: null` alone means nothing.

## Failure modes

| Symptom | Cause | Fix |
| --- | --- | --- |
| `bodies: 0`, extrude succeeded silently | curves are not joined — coincident coordinates are still separate points | add `coincident` between `eN.end` and `eM.start` |
| `sketchSolveStatus: OVERDEFINED` | too many relations for the given geometry | drop redundant constraints; for splines see next row |
| `type: "spline"` accepted but no region | the interpolated-spline entity needs UI-computed handle/derivative values | use `bezier`, `bspline`, `conic` or `arc` |
| different edge counts between sections | one section built from more curves | rebuild every section with the same number of curves |

## Reference run

Two conics per section + coincident → extrude 40 mm: bodies=1, bbox=160 × 40 × 16 mm,
volume=68 267 mm³. Two Béziers per section, thicknesses 20/12 mm: bodies=1, bbox=160 × 40 × 32 mm,
volume=136 534 mm³.
