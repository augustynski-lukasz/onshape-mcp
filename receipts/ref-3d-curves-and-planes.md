# 3D curves, and planes on them

layer: ref
applies_to: generic
tools: onshape_add_spec_feature, onshape_eval_featurescript, onshape_sketch_circle, onshape_sweep, onshape_measure, onshape_get_body_details
requires: two surfaces that intersect, or two sketches to project
depends_on: ref-feature-payload-skeletons

## Status

Verified (2026-12-13, `docs/verification-report.md`): making a 3D curve (length 49.44 mm measured),
placing a plane on it, and deleting bodies. A construction plane accepts **either** a plain id list or
a `qCreatedBy` query.
Sweeping along the curve also works — see [`app-pipe-along-3d-curve.md`](app-pipe-along-3d-curve.md):
the profile has to be placed at the curve point **in sketch coordinates**, because a sketch keeps the
global coordinate system.

## When to use / not to use

- Use when: a path cannot be drawn in one sketch — a pipe between two surfaces, a wire that has to
  follow a face.
- Do not use when: the path is planar (sketch it) or a helix (`onshape_helix` is simpler).

## Making the curve

**By intersecting two surfaces** — `intersectionCurve`, two plain queries:

```json
{"feature_type": "intersectionCurve", "name": "isect",
 "values": {"group1": ["JHC"], "group2": ["JKC"]}}
```

`group1`/`group2` are face ids from `onshape_get_body_details`. Two cylinders on perpendicular axes
give a closed 3D curve; a cylinder and a plane give an ellipse.

**By projecting two sketches** — `projectCurves` with `curveProjectionType: TWO_SKETCHES`,
`sketchEdges1`/`sketchEdges2`, plus `projectionType` (`DIRECTION` or `NORMAL_TO_TARGET`). This is the
"combine two 2D views into one 3D path" technique, with no extra features needed.

## Measuring it

`onshape_eval_featurescript` takes a **function expression**, and the feature id must be wrapped in
`makeId` — a bare string fails with `No matching function for qCreatedBy(string, EntityType)`:

```
function(context is Context, queries) {
  return evLength(context, {"entities" : qCreatedBy(makeId("<curveFeatureId>"), EntityType.EDGE)});
}
```

Expect a length in metres (`0.04944` = 49.44 mm). This is the only way to size a 3D path before
building on it.

## Planes on the curve

`cPlane` supports the types a sweep needs (`specs/cPlane.md`):

| `cplaneType` | Use |
| --- | --- |
| `CURVE_POINT` | plane at a point of a curve — needs the curve **and** a point, see below |
| `TANGENT_PLANE` | plane tangent to a face at a point |
| `PLANE_POINT`, `LINE_ANGLE`, `LINE_POINT`, `THREE_POINT`, `MID_PLANE` | the rest of the UI's plane menu |

```json
{"feature_type": "cPlane", "name": "pl-cp",
 "values": {"cplaneType": "CURVE_POINT",
            "entities": {"query": "query = qCreatedBy(id + \"<curveFeatureId>\", EntityType.EDGE);"}}}
```

**A curve-point plane needs a curve and a point.** Passing only the curve creates a feature that
looks fine from the API (it returns a `featureId`) and sits in ERROR in the UI:
*"Curve point plane requires a curve and a point"*. The working selection is a union of the curve's
edge and one of its vertices:

```json
{"type": "curve_point",
 "curve_feature": "<curveFeatureId>"}
```

which the builder expands to
`query = qUnion([qCreatedBy(id + "<fid>", EntityType.EDGE), qNthElement(qCreatedBy(id + "<fid>", EntityType.VERTEX), 0)]);`

A sketch created on the resulting plane solves — that, not the feature id, is the proof the plane is
usable.

A sketch created on that plane (`plane_feature: "<cPlaneFeatureId>"`) lands at the curve start.

## Resolved: the sweep needed a coordinate transform, not a different query

The sweep was never the problem. A sketch on a construction plane keeps the **global** axes, so a
profile at `(0, 0)` sits at the document origin; project the curve point into sketch coordinates and
the sweep produces a body immediately (bodies 2 → 3, volume +1 398 mm³ vs analytic 1 398 mm³).

## Open gap (historical)

The sweep along that curve was accepted (`creationApplied: true`) and added no body: after it, the
measure reported the same two cylinders (196 350 mm³ = π·20²·100 + π·15²·100) and no tube.

Tested and **ruled out**: adding a `PIERCE` between the profile's centre and the curve. The sketch
with the pierce is created without error, the sweep is accepted, and the body count still does not
change — so the missing piece is not the relation.

Remaining hypotheses, in order:

1. `cPlane` `CURVE_POINT` may need **both** the curve and a point on it in `entities`; with only the
   curve it may place the plane away from the path, and a profile that does not touch the path is
   rejected silently;
2. a **closed** path may need the `wireProfilesArray` variant for curve-driven sweeps — `trimEnds:
   false` and `extendToFullPath: true` were both tried and changed nothing;
3. the sweep may need the path as `BTMIndividualSketchCurveQuery` rather than a plain
   `BTMIndividualQuery` over `qCreatedBy`.

## Verify

1. `onshape_get_features` → the curve feature exists and is not ERROR (read it back from the creation
   response if the features endpoint is slow — it has been unreliable on busy Part Studios).
2. `onshape_eval_featurescript` with `evLength` → a positive length in metres.
3. After a sweep: `onshape_measure` → body count **increased** by one. If it did not, the sweep did
   nothing regardless of its status.

## Failure modes

| Symptom | Cause | Fix |
| --- | --- | --- |
| `Variable id not found` / `No matching function for qCreatedBy(string, …)` | the eval endpoint has no `id` variable, and the id must be an `Id` | use `makeId("<fid>")` |
| sweep accepted, no new body | profile not constrained to the path | add `COINCIDENT`/`PIERCE` between profile and curve |
| `intersectionCurve` ERROR | the two queries are the same face, or faces do not meet | pick faces from different bodies |
| empty curve | surfaces are tangent, not intersecting | move one body |

## Reference run

- Two cylinders (Ø40 axis Y, Ø30 axis X) → `intersectionCurve` OK, curve length **49.44 mm** measured
  with `evLength`.
- `cPlane` `CURVE_POINT` with only the curve → feature created, **ERROR in the UI**
  (*"requires a curve and a point"*).
- `cPlane` `CURVE_POINT` with curve + first vertex (`curve_feature`) → a circle sketched on it
  solves `UNDERDEFINED`.
- Circle Ø6 sketched on that plane, sweep along the curve → accepted, **no body added**
  (measure stayed at 196 350 mm³, two bodies).
- The same with a `PIERCE` from the circle's centre to the curve → identical result, so the relation
  is not the blocker.
- The same with `trimEnds: false`, and with `trimEnds: false` + `extendToFullPath: true` → identical
  again: 2 bodies, 196 350 mm³.
