# One shape, several encodings — and which one survives a human edit

layer: ref
applies_to: generic
tools: none
requires: nothing
depends_on: —

Two independent criteria decide the encoding. The first is mechanical: the next operation consumes
the profile through a fixed interface (a loft matches edge to edge). The second is human: someone
will open the part in the UI later and try to change a dimension. An encoding that is elegant for
the build and hostile to editing is the wrong encoding.

## Same shape, different encodings

Example: a rounded rectangle 260 × 100 with R30 corners.

| Encoding | Edges | Loft-compatible as a section | Hands-on editing in UI | Cost |
| --- | --- | --- | --- | --- |
| 4 lines + 4 arcs (what a UI Sketch fillet writes) | 8 | yes, if every section also has 8 | good: `TANGENT` relations + `RADIUS` dimension; the corner itself cannot be re-filleted after closing the sketch, only the radius edited — see `ref-sketch-fillet-encoding.md` | most entities to keep in sync |
| polyline, 80 sampled points | 80 | **no** — ~50 collinear triples give zero-curvature strips | **bad**: 80 unrelated points, no radii, no relations | cheap to generate, unusable afterwards |
| superellipse `abs(x/a)^n + abs(y/b)^n = 1` sampled into arcs | 1 closed curve | yes | medium: one curve, `a`, `b`, `n` exist only in the generator | needs regeneration to change `n` |
| 2 conics / 2 Béziers | 2 | yes — the easiest invariant to hold | medium: control points can be dragged, but no driving dimensions | simplest to keep consistent across sections |

Rule of thumb: **keep the edge count low and every section identical**; prefer entities that carry a
dimension (radius, angle, length) over entities that carry only coordinates.

## Editability ranking

Prefer, in this order:

1. **Native feature with a driving dimension or a variable** — `extrude depth`, `fillet radius`,
   sketch dimensions bound to `#variables`. Changing a number in the UI moves the geometry.
2. **Sketch geometry with relations plus dimensions** — corners coincident, sides horizontal,
   width/height driving. The rectangle and circle builders in this server already do this.
3. **Curve entities defined by coordinates** — conic, Bézier, bspline, sampled superellipse. Valid and
   loft-friendly, but the UI shows only control points; there is no parametric handle unless a
   dimension is added by hand afterwards.
4. **Bulk-sampled polylines** — last resort. Hundreds of unrelated points, no relations, no radii; a
   human cannot edit them and a loft usually rejects them.

## Consequences for generated models

- Emit dimensions and relations wherever the builder supports them (`sketch_rectangle`,
  `sketch_circle` with `width_variable`/`diameter_variable`); do not disable them for convenience.
- Drive sizes from the Part Studio variable table when a part is meant to be resized: a variable
  named once is editable in one place, in the UI, by someone who has never seen the generator.
- Prefer several simple features over one clever feature: a user can edit an extrude depth and a
  fillet radius, but not the internals of an opaque FeatureScript call.
- When a build must bake geometry (curves), say so in the receipt, and add a hand-added dimension to
  the critical size if the part is expected to be tuned later.
- Keep construction geometry (axes, guide lines) on named sketches, not inline coordinates: it is what
  a user reaches for when they re-pattern or re-loft.

## Failure modes

| Symptom | Cause | Fix |
| --- | --- | --- |
| user cannot change the size in the UI | geometry baked as coordinates | re-emit with dimensions/variables, or add dimensions by hand |
| part breaks when one dimension is edited | relations missing, so geometry drifts | add coincident/parallel/vertical relations, then dimensions |
| a "wrong-looking" profile that cannot be fixed by dragging | polyline sampled from a curve | rebuild the section from curve entities |
| loft fails only after an edit | sections no longer share an edge count | keep every section at the same entity count by construction |

## Reference run

Same outline, three encodings: polyline rectangle → loft chain `bodies: 0`; superellipse→curve chain →
`bodies: 1`, bbox 2000 × 264.95 × 100.16 mm; two-conic sections → `bodies: 1`, bbox 2000 × 260 × 100 mm.
The rectangle sketch tool also emits width/height as driving dimensions plus relations, which the
curve builders do not.
