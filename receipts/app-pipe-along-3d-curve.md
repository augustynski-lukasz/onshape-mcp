# Pipe along the 3D curve where two surfaces meet

layer: app
applies_to: generic
tools: onshape_sketch_circle, onshape_extrude, onshape_get_body_details, onshape_intersection_curve, onshape_construction_plane, onshape_get_sketch_info, onshape_eval_featurescript, onshape_sweep, onshape_measure
requires: two bodies whose surfaces intersect along the path you want
depends_on: ref-3d-curves-and-planes

## When to use / not to use

- Use when: a pipe, gasket, wire or fillet bead has to follow the curve where two surfaces meet.
- Do not use when: the path is planar (sketch it) or a simple helix (`proc-spring-from-helix.md`).

## The trap this exists for

A sketch made on a construction plane keeps the **global** coordinate system. An entity drawn at
`(0, 0)` therefore lands at the *document* origin, not at the point the plane was placed on — on a
curve-point plane that is somewhere in the middle of the model, so the profile sits far from the path
and the sweep returns `creationApplied: true` while adding **nothing** (measured: 0 mm³).

`PIERCE` between the profile centre and the curve does **not** fix it — tested, the profile stays put.

The working method: read the plane's coordinate system, project the curve's start point into it, and
place the profile at those sketch coordinates.

## Procedure

1. Build the two bodies whose surfaces cross — e.g. cylinders Ø40 and Ø30 on perpendicular axes:
   ```json
   {"plane": "Front", "center": [0, 0], "radius": 20}
   {"plane": "Right", "center": [0, 0], "radius": 15}
   ```
   each extruded 100 mm.
2. `onshape_get_body_details` → the two faces whose `surface.btType` is `BTCylinderDescription-686`.
3. `onshape_intersection_curve` with `group1`/`group2` = those faces. The result is the path.
4. Measure it: `evLength` over `qCreatedBy(makeId("<fid>"), EntityType.EDGE)` — expect metres
   (0.04944 = 49.44 mm here).
5. `onshape_construction_plane` with `type: "curve_point"` and `curve_feature: "<curveFid>"`. The
   builder supplies the curve **and its first vertex**; a plane carrying only the curve is created
   with an id but sits in ERROR ("requires a curve and a point").
6. Read the plane's coordinate system from a throwaway sketch on it:
   `onshape_sketch_circle` (any small circle) → `onshape_get_sketch_info` → `sketchMatrix`.
7. Project the curve start into sketch coordinates:
   ```
   x_axis = m[0:3], y_axis = m[4:7], origin = (m[3], m[7], m[11])
   u = dot(P - origin, x_axis), v = dot(P - origin, y_axis)
   ```
   `P` is `evVertexPoint(context, {"vertex": qNthElement(qCreatedBy(makeId(fid), EntityType.VERTEX), 0)})`.
   For this geometry: P = (13.229, 0, −15) mm → **(13.229, 15.000)** in sketch coordinates.
8. `onshape_sketch_circle` the wire on the same `plane_feature` at `(u, v)`.
9. `onshape_sweep` with `profile` = the wire sketch and `path_feature` = the curve.
10. `onshape_measure`: one more body, volume up by the tube.

## Parameters

| Name | Typical | Effect | Failure if wrong |
| --- | --- | --- | --- |
| `group1` / `group2` | one face each | which surfaces define the curve | the same face twice gives an error; tangent surfaces give an empty curve |
| `curve_feature` | the intersection curve | supplies curve + first vertex to the plane | passing only the curve leaves the plane in ERROR |
| profile position `(u, v)` | projected curve start | where the tube sits | `(0, 0)` puts it at the document origin and the sweep silently does nothing |
| wire radius | 3 mm | tube thickness | larger than the local surface radius self-intersects |

## Verify

1. `onshape_measure` → **body count increases by exactly one**.
2. Volume delta = `π · r_wire² · L` with `L` from step 4. Reference: π·3²·49.44 = **1 398 mm³**,
   measured **1 398 mm³**.
3. The new body's bbox lies around the curve, not at the origin.

## Failure modes

| Symptom | Cause | Fix |
| --- | --- | --- |
| accepted, no new body | profile not on the path | project the curve start into sketch coordinates (step 7) |
| plane in ERROR after the call | only the curve was selected | pass `curve_feature` so the builder adds a vertex |
| `PIERCE` between centre and curve changes nothing | the relation does not move the entity onto the curve | place it explicitly |
| volume right but shape mirrored | the `v` sign from the axis projection | use the axis dot products; do not flip by hand |

## Reference run

Cylinders Ø40 (axis Y) and Ø30 (axis X), both 100 mm, intersection curve length **49.44 mm**;
curve start (13.229, 0, −15) mm → sketch coordinates **(13.229, 15.000)**; wire Ø6 swept along the
curve:

| | before | after |
| --- | --- | --- |
| bodies | 2 | **3** |
| volume | 196 350 mm³ | **197 747 mm³** (+1 398) |
| analytic tube π·3²·49.44 | — | 1 398 mm³ |

The whole flow is automated in `scripts/pipe-along-curve.py` (`ONSHAPE_MCP_RUN=… python3
scripts/pipe-along-curve.py --doc <did> --ws <wsid>`), which reproduces exactly these numbers.
