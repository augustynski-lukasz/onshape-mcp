# Derive the payload of an unknown sketch entity

layer: proc
applies_to: generic
tools: onshape_request, onshape_create_sketch, onshape_extrude, onshape_get_sketch_info, onshape_measure
requires: read budget (see `ref-api-rate-limits.md`); a document already containing the entity
depends_on: ref-api-rate-limits

## When to use / not use

- Use when the entity type is missing from this server, or is accepted but does not behave
  (no region, wrong shape).
- Not for guessing: `btType` numbers are versioned (`-115`, `-116`, `-1189`, `-2284`) and appear in
  no text documentation.

## Procedure

1. Find a document containing the entity. Onshape's own sketch reference:
   `did 31a1864ce146242e0041ada7`, version `98e9ea3fc5ac9c64559488b9`,
   element `e138994dacce6d9757e6fc2b`. A document of your own with the same entity is equivalent
   and stays within your content.
2. `onshape_request {method: "GET", path: "/api/documents/d/<did>/v/<vid>/elements"}`
   — a **version** takes `v`; `w` returns 404 "Workspace not found".
3. `onshape_request {method: "GET", path: "/api/partstudios/d/<did>/v/<vid>/e/<eid>/features"}`
   — do not add `noSketchGeometry=true`, it empties `entities`.
4. Decode: this response uses the internal form `{type, typeName, message}`. Read
   `features[i].message.entities[j].message.geometry.message`; entity-level `parameters` are at
   `…entities[j].message.parameters`.
5. Reproduce the field set exactly (including `internalIds` and the entity parameters), then prove it
   with `proc-closed-profile.md` steps 2–5.

## Parameters

| Name | Meaning |
| --- | --- |
| `{wvm}` | literal `w` or `v`; versions answer only on `v` |
| `featureStates` | per-feature status after a write; `ERROR` = regenerated and failed |
| entity `parameters` | `splinePointCount`, `.N.hasInternalHandle`, … live on the entity |

## Verify

1. `onshape_get_sketch_info` → `sketchSolveStatus` in (`UNDERDEFINED`, `FULLY_DEFINED`).
2. `onshape_extrude` + `onshape_measure` → `bodies == 1`.
3. Only then trust the encoding and write it into the builder.

## Failure modes

| Symptom | Cause | Fix |
| --- | --- | --- |
| sketch accepted, `bodies: 0` | entity does not close the profile | compare field by field against the source; check solve status |
| `404 Workspace not found` | version id used with `w` | switch the segment to `v` |
| `entities: []` | `noSketchGeometry=true` | drop the parameter |
| bare `400 Request could not be processed` | hand-built POST via `curl` | post through the MCP tool, which validates the shape |

## Reference run

Reference document: 8 sketches; "5 - Splines and Ellipses" carries
`BTCurveGeometryEllipse` + `BTCurveGeometryInterpolatedSpline`. The interpolated spline reproduced
field for field still solves OVERDEFINED with `bodies: 0`; conic, ellipse, Bézier and bspline
derived the same way each extrude to one body.
