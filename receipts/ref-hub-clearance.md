# Blade clearance inside a hub of given thickness

layer: ref
applies_to: specific: a blade root that must not protrude through a flat hub face
tools: onshape_measure
requires: nothing
depends_on: —

The z-extent of a root section, i.e. how far it reaches from the mid-plane, is

```
z = sqrt((c/2 · sin θ)² + (t · cos θ)²)
```

with `c` the chord, `t` the section thickness at the root station and `θ` the pitch there.
The requirement is `z ≤ T_hub / 2`, plus margin for the loft's own bulge between stations.

| `c` | `t` | `θ` | `z` | Against `T_hub/2 = 50` |
| --- | --- | --- | --- | --- |
| 220 | 44 | 26° | 52.1 | 2 mm proud; the loft bulge measured 53.4 mm |
| 200 | 42 | 20° | 40.6 | safe |
| 210 | 40 | 16° | 48.1 | measured exactly 50.0 with this geometry |

## How to apply

- Choose the root pitch first, then solve for the largest `c` that satisfies `z ≤ T_hub/2 − bulge`.
  Assume bulge ≈ 3–5 % of `z` until measured.
- Reducing the root pitch is cheaper than thickening the hub: pitch enters as `sin θ`.
- Measure, do not trust the formula alone: `onshape_measure` reports the real `bbox.z`; the formula
  predicts the section, the loft interpolates between sections.

## Failure modes

| Symptom | Cause | Fix |
| --- | --- | --- |
| `bbox.z > T_hub` | `z` over the half thickness | lower `θ` or `c` at the root |
| flange face not planar in the render | blade crossing the plane | same fix; do **not** trim afterwards |
| trimming split the model into 3 bodies | a planar `REMOVE` over the hub footprint cut the blade roots | undo the trim, fix the geometry instead |

## Reference run

`c=210, t=40, θ=16°` in a Ø260 × 100 hub: `onshape_measure` → bbox.z = 100.0000 mm exactly,
bodies=1.
