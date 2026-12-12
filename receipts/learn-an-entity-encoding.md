# Derive the payload of an unknown sketch entity

applies_to: generic
tools: onshape_request (GET), onshape_create_sketch, onshape_extrude, onshape_get_sketch_info, onshape_measure
requires: read budget on `GET /features` (see `diagnose-rate-limit-429.md`); a public reference document or your own document containing the entity

## When to use / not use

- Use when you must write an entity type this server does not expose, or when a new entity is
  accepted but does not behave (e.g. no region, wrong shape).
- Do not guess `btType` numbers or field names: they are versioned (`-115`, `-116`, `-1189`, `-2284`)
  and are not present in any text documentation.

## Procedure

1. Find a document that already contains the entity. Onshape's own sketch reference:
   `did 31a1864ce146242e0041ada7`, version `98e9ea3fc5ac9c64559488b9`,
   element `e138994dacce6d9757e6fc2b` (lines, circles, arcs, ellipse, **splines**, points, slots).
   A document of your own with the entity drawn in the UI works the same and stays within your content.
2. List elements (note `v`, not `w`, for a version):
   `onshape_request {method: "GET", path: "/api/documents/d/<did>/v/<vid>/elements"}`
3. Read the features:
   `onshape_request {method: "GET", path: "/api/partstudios/d/<did>/v/<vid>/e/<eid>/features"}`
   Do **not** add `noSketchGeometry=true` — it returns `entities: []`.
4. Decode the response shape: this endpoint answers in the internal form
   `{type, typeName, message}`, not `btType`. Read
   `features[i].message.entities[j].message.geometry.message`.
5. Copy the field set into the builder (or into `onshape_request` as a POSTed `BTMSketch-151`),
   keeping every field the server wrote, including `internalIds` and entity-level `parameters`.
6. Prove it: `onshape_create_sketch` with the new entity → `onshape_get_sketch_info` →
   `onshape_extrude` → `onshape_measure`.

## Parameters

| Name | Meaning |
| --- | --- |
| `{wvm}` | literally `w` or `v`; versions answer only on `v` (a `w` call returns 404 "Workspace not found") |
| `entities[].message.parameters` | entity-level parameters (`splinePointCount`, `.N.hasInternalHandle`, …) — they live on the entity, not in `geometry` |
| `featureStates` | per-feature status after the write; `ERROR` means it regenerated and failed |

## Verify

Predicates, in order:

1. `onshape_get_sketch_info` → `sketchSolveStatus` is `UNDERDEFINED` or `FULLY_DEFINED`
   (`OVERDEFINED` = the solver rejects the relation set; for splines it means no region).
2. `onshape_extrude` on that sketch → `onshape_measure` → `bodies == 1`.
3. Only then trust the encoding.

## Failure modes

| Symptom | Cause | Fix |
| --- | --- | --- |
| sketch accepted, `bodies: 0` | entity does not close the profile, or is not a valid region | check `sketchSolveStatus`; compare against the source payload field by field |
| `404 Workspace not found` | version id used with `w` | switch the path segment to `v` |
| `message`/`typeName` keys, no `btType` | internal encoding | read `.message.…` instead |
| `entities: []` in the response | `noSketchGeometry=true` | drop that query parameter |
| hand-built POST returns bare `400 Request could not be processed` | `curl` gives no field-level detail | post through the MCP tool, which validates the shape |

## Reference run

Reference document read: 8 sketches; feature "5 - Splines and Ellipses" carries one
`BTCurveGeometryEllipse` and one `BTCurveGeometryInterpolatedSpline`. The interpolated spline
reproduced field for field is still `OVERDEFINED` with `bodies: 0` — the handle/derivative values the
UI computes are missing, and no public payload exposes them. Conic, ellipse, Bézier and bspline
entities derived the same way all extrude to a single body.
