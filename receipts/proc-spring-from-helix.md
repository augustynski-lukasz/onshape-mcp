# Build a spring from the native helix

layer: app
applies_to: generic
tools: onshape_sketch_circle, onshape_extrude, onshape_helix, onshape_sweep, onshape_get_body_details, onshape_add_spec_feature, onshape_measure
requires: nothing beyond a Part Studio
depends_on: proc-sweep-twist-and-helix

## When to use / not to use

- Use when: a coil, auger or any wire form whose centreline is a helix is needed.
- Do not use when: the path is not a helix — use a projected or composite curve as the sweep path
  (`onshape_sweep` with `path_feature`).

## The trap this recipe exists for

The helix is a **feature**, not a sketch, so `onshape_sweep` needs `path_feature` (which becomes
`qCreatedBy(id + "<fid>", EntityType.EDGE)`), not `path`. And the profile plane must be
**perpendicular to the helix tangent at the start**: with a 5-turn helix of Ø40 started at angle 0 the
tangent is the circumferential direction, so the wire circle belongs on `Top`, not on `Front`. A
profile in the wrong plane is still accepted and produces a degenerate tube a tenth the size
(measured 631 mm³ instead of ~7 900).

## Procedure

1. Make a face for the helix to wrap around — a cylinder is the simplest carrier:
   ```json
   {"plane": "Front", "center": [0, 0], "radius": 20, "name": "cyl"}
   ```
   then `onshape_extrude` that sketch 50 mm.
2. `onshape_get_body_details` → find the face whose `surface.btType` is `BTCylinderDescription-686`.
3. `onshape_helix`:
   ```json
   {"axis_type": "surface", "entities": ["<cylFaceId>"], "path_type": "turns",
    "revolutions": 5, "height": 50, "handedness": "ccw", "start_angle": 0, "name": "hx"}
   ```
4. Wire profile on the plane normal to the tangent, centred on the helix start:
   ```json
   {"plane": "Top", "center": [20, 0], "radius": 2, "name": "wire"}
   ```
5. `onshape_sweep` with the helix as the path:
   ```json
   {"profile": "<wireSketchId>", "path_feature": "<helixFeatureId>", "name": "spring"}
   ```
6. Drop the carrier cylinder so the spring stands alone:
   `onshape_add_spec_feature` → `deleteBodies` with the cylinder's body id.
7. `onshape_measure`.

## Parameters

| Name | Typical | Effect | Failure if wrong |
| --- | --- | --- | --- |
| `revolutions` × `height` | 5 × 50 mm | pitch = height / revolutions | turns × pitch ≠ height gives a stretched or clipped coil |
| `handedness` | `ccw` | winding direction | mirrored spring |
| wire profile plane | `Top` for a Ø40 coil started at 0° | must be normal to the tangent | a `Front` profile collapses the tube (631 mm³) |
| `path_feature` vs `path` | `path_feature` | a feature path vs a sketch path | a sketch-only call cannot follow the helix |

## Verify

1. `onshape_measure` → `bodies: 1` after the cylinder is deleted, bbox = coil Ø + wire Ø in both
   radial directions (44 × 49 × 44 for Ø40, wire Ø4, height 50).
2. Volume against the analytic tube `π · r_wire² · n · √((π·D)² + pitch²)`; expect the measured value
   to come out **10 % low** because the measure endpoint tessellates a thin tube — a body a *tenth* of
   the analytic size means the profile plane was wrong, not a tolerance.
3. `onshape_get_body_details` → 3 faces (lateral + two caps) on the spring body.

## Failure modes

| Symptom | Cause | Fix |
| --- | --- | --- |
| tube volume ≈ `π r² × height` | profile plane parallel to the path | put the profile on the plane normal to the tangent |
| two bodies, one a cylinder | the carrier face was never deleted | `deleteBodies` on the carrier body |
| sweep builds but the coil is straight | `path` was passed a sketch instead of `path_feature` | pass the helix's feature id |
| helix ERROR | the face is planar | use the cylindrical face, or `axis_type: axis` |

## Reference run

Ø40 coil, wire Ø4, 5 turns, height 50 mm (pitch 10), `ccw`:

| attempt | bodies | volume | note |
| --- | --- | --- | --- |
| profile on `Front` | 1 (+cylinder) | **631 mm³** | profile parallel to the path — degenerate |
| profile on `Top`, cylinder deleted | **1** | **7 106 mm³** | bbox 44 × 49 × 44 |
| analytic tube | — | 7 921 mm³ | `π·2²·5·√((π·40)²+10²)` = π·4·630.3 |
