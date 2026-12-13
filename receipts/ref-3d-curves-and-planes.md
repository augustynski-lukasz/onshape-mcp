# 3D curves, their length, and planes on them

layer: ref
applies_to: generic
tools: onshape_intersection_curve, onshape_construction_plane, onshape_eval_featurescript, onshape_get_sketch_info, onshape_get_body_details
requires: two surfaces that intersect, or two sketches to project
depends_on: ref-selection-queries

## When to use / not to use

- Use when: a path cannot be drawn in one sketch — a pipe between two surfaces, a wire that follows a
  face.
- Do not use when: the path is planar (sketch it) or a helix (`onshape_helix` is simpler).
- The pipe built on such a curve has its own recipe:
  [`app-pipe-along-3d-curve.md`](app-pipe-along-3d-curve.md).

## Make the curve

**Intersection of two surfaces** — `onshape_intersection_curve`, two plain queries over face ids from
`onshape_get_body_details`:

```json
{"group1": ["JHC"], "group2": ["JKC"]}
```

Two cylinders on perpendicular axes give the curve used in the measurements below; a cylinder and a
plane give an ellipse.

**Projection of two sketches** — `projectCurves` with `curveProjectionType: TWO_SKETCHES` combines a
Front curve and a Top curve into one 3D path. Parameter ids: `sketchEdges1`, `sketchEdges2`,
`projectionType` (`DIRECTION` or `NORMAL_TO_TARGET`), `directionQuery`, `oppositeDirection`.

## Measure it

`eval_featurescript` takes a **function expression**, and the feature id must be wrapped in `makeId`:

```
function(context is Context, queries) {
  return evLength(context, {"entities" : qCreatedBy(makeId("<curveFeatureId>"), EntityType.EDGE)});
}
```

The answer is in metres (`0.04944` = 49.44 mm). This is the only way to size a path before building on
it, and it is what makes the swept volume checkable afterwards.

## Put a plane on it

`cPlane` covers the whole UI menu (`specs/cPlane.md`):

| `cplaneType` | Use |
| --- | --- |
| `CURVE_POINT` | plane through a point of a curve — the profile plane for a sweep |
| `TANGENT_PLANE` | plane tangent to a face at a point |
| `OFFSET`, `PLANE_POINT`, `LINE_ANGLE`, `LINE_POINT`, `THREE_POINT`, `MID_PLANE` | the rest of the dialog |

**`CURVE_POINT` needs a curve and a point.** A selection carrying only the curve returns a `featureId`
while the feature sits in ERROR: *"Curve point plane requires a curve and a point"*. The working
selection is a union of the curve's edge and one of its vertices:

```json
{"type": "curve_point", "curve_feature": "<curveFeatureId>"}
```

which expands to
`query = qUnion([qCreatedBy(id + "<fid>", EntityType.EDGE), qNthElement(qCreatedBy(id + "<fid>", EntityType.VERTEX), 0)]);`

A sketch created on the resulting plane solves — that, not the feature id, is the proof the plane is
usable.

## Where the profile goes

A sketch on a construction plane keeps the **global** coordinate system, so an entity drawn at `(0, 0)`
lands at the document origin, not at the point the plane was placed on. Project the curve point into
sketch coordinates first: the arithmetic and the measured result are in
[`app-pipe-along-3d-curve.md`](app-pipe-along-3d-curve.md).

## Verify

1. `eval_featurescript` with `evLength` → a positive length in metres.
2. A sketch on the curve-point plane reports a solve status (`UNDERDEFINED` is normal for an
   undimensioned entity).
3. Anything built on the curve must change a measurement — body count or volume. A feature that
   returns `creationApplied: true` and changes neither is a silent no-op
   ([`ref-selection-queries.md`](ref-selection-queries.md)).

## Failure modes

| Symptom | Cause | Fix |
| --- | --- | --- |
| `Variable id not found` / `No matching function for qCreatedBy(string, …)` | the eval endpoint has no `id` variable, and the id must be an `Id` | use `makeId("<fid>")` |
| plane created, then ERROR in the UI | only the curve was selected | pass `curve_feature` so a vertex is added |
| sweep accepted, no new body | profile not on the path | project the curve point into sketch coordinates |
| empty curve | surfaces are tangent, not intersecting | move one body |
