# What a multi-section loft accepts (measured rules)

layer: ref
applies_to: generic
tools: onshape_loft, onshape_measure
requires: nothing
depends_on: —

Five rules established by building against a live Part Studio. Apply them before spending calls:
each violated rule produces `bodies: 0` with no error message.

| # | Rule | Evidence |
| --- | --- | --- |
| 1 | Two sections always succeed, whatever the shapes (rect→aerofoil, rect→rect, curve→curve) | probes A/B/C |
| 2 | A polyline **rectangle at the end** of a 3+ section chain fails silently | probe D |
| 3 | The same rectangle **in the middle** of a 5-section chain succeeds; 7 sections fail | probes E/G |
| 4 | A polyline rectangle carries ~50 collinear vertex triples at 80 points; the loft gets zero-curvature strips | counted on the generated sections |
| 5 | Twist between neighbours self-intersects above a threshold: 26° over 350 mm fails, 13° over 700 mm works | probes E/G |

## Consequences for section design

- Section shape must be **closed**, **CCW**, with vertex 0 at the extreme +u point, centred on the
  span axis. Otherwise vertex *k* of one section matches vertex *k + n/2* of the next and the
  surface folds ("bottom joins top").
- Replace a polyline rectangle with a superellipse `|x/a|^n + |y/b|^n = 1`, n≈6 — 0 collinear
  triples, reads as a rounded rectangle, and the chain lofts.
- All sections need the **same edge count**; a curve-based section (one conic, one Bézier) gives one
  or two edges, which is the easiest invariant to keep.
- Size the twist step against the span: halve the pitch change rather than adding stations.

## Failure modes

| Symptom | Cause | Fix |
| --- | --- | --- |
| `isError: null`, `bodies: 0` | rules 1–5 violated | change the design, do not retry the same input |
| surface twisted, body present | winding/phase mismatch | enforce CCW and vertex 0 placement |
| crease along the body | two sections coincide | remove the duplicate station |
| feature in ERROR after editing a station | sketch moved off its plane | re-create the sketch |

## Reference run

Five sections, pitch ≤13°: bodies=1, bbox 2000 × 264.95 × 100.16 mm, 15.18 L.
Seven sections with a polyline rectangle: bodies=0.
