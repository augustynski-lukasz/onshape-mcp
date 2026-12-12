# Encode a sketch circle the way the UI does

layer: ref
applies_to: generic
tools: onshape_sketch_circle, onshape_get_sketch_info, onshape_extrude, onshape_measure
requires: a Part Studio and a plane
depends_on: ref-pin-a-sketch

## When to use / not to use

- Use when: a circle has to be created, dimensioned, or matched against a UI-made sketch.
- Do not use when: the profile is an arc of a circle (`Circle-115` plus `startParam`/`endParam`) — that
  is a curve segment, not a closed circle.

## What the UI actually stores

Read back from the Onshape reference document ("2 - Circles and Arcs", five circles; "7 - Offset
Plane Sketch", one circle):

```json
{"btType": "BTMSketchCurve-4", "entityId": "5dGdqBAMwURk", "centerId": "5dGdqBAMwURk.center",
 "internalIds": [], "parameters": [], "isConstruction": false,
 "geometry": {"btType": "BTCurveGeometryCircle-115",
              "radius": 0.017218606107305648, "xCenter": 0.0, "yCenter": 0.0,
              "xDir": 1.0, "yDir": 0.0, "clockwise": false}}
```

- **One entity per circle.** The centre is not a separate entity — it is the implicit sub-point
  `<entityId>.center`, and constraints refer to it by that name.
- **No point sits on the circumference** and `internalIds` is empty.
- Both UI tools — "center point circle" and "3 point circle" — produce **this same encoding**. The
  three-point tool computes centre and radius from three clicks and **discards the points**; the
  sketch keeps no trace of them (verified: the five-circle sketch has five entities and one line,
  nothing else).
- Dimensioning is a constraint on the circle entity itself:
  - `DIAMETER` — `{localFirst: <id>, length, labelRatio, labelAngle}`; the UI's default,
  - `RADIUS` — same plus `radiusDisplay: "RADIAL"`.

## Procedure

1. `onshape_sketch_circle` — centre form:
   ```json
   {"doc": "<did>", "ws": "<ws>", "elem": "<eid>", "plane": "Front",
    "center": [0, 0], "radius": 25, "dimension": "radius", "pin": "origin"}
   ```
   Expect: one entity `circle.1` with `centerId: "circle.1.center"`, a `RADIUS` constraint carrying
   `radiusDisplay: "RADIAL"`, and — with `pin` — one `COINCIDENT` on `circle.1.center` whose
   `externalSecond` queries `deterministicIds: ["IB"]`.
2. `onshape_sketch_circle` — three-point form:
   ```json
   {"doc": "<did>", "ws": "<ws>", "elem": "<eid>", "plane": "Front",
    "mode": "three_point", "through": [[0, 0], [100, 0], [0, 60]]}
   ```
   The builder solves the circumcircle (`circumcircleOf`) and emits the single circle entity; the
   three points are **not** written. Collinear or coincident points raise
   `Three-point circle needs three non-collinear, distinct points.` and nothing is created.
3. Extrude and confirm the size numerically (see Verify). A circle created from three points is
   unpositioned unless `pin` is passed, so it reports `UNDERDEFINED` — the same as the UI.

## Parameters

| Name | Typical | Effect | Failure if wrong |
| --- | --- | --- | --- |
| `mode` | `"center"` (default) / `"three_point"` | which inputs are read | `three_point` without exactly three `through` points throws before calling the API |
| `dimension` | `"diameter"` (default) / `"radius"` | dimension constraint written | a radius dimension on a slot cap or arc is not the same constraint |
| `pin` | `"origin"` | ties `circle.1.center` to the sketch origin | without it the circle reports `UNDERDEFINED` and later edits may move it |
| `diameter_variable` | a variable name | drives the dimension from the variable table | a missing variable leaves the sketch failing to solve |

## Verify

1. `onshape_get_sketch_info` → `sketchSolveStatus` is `WELL_DEFINED` when a centre is pinned or the
   circle carries both dimensions, `UNDERDEFINED` for an unpinned three-point circle.
2. `onshape_get_features` → exactly one entity whose `centerId` is `<entityId>.center`, and no
   point entities on the circumference.
3. `onshape_extrude` + `onshape_measure` → `bbox.x == bbox.z == 2 · radius` and
   `volume == π · radius² · depth`. Any deviation means a different radius was solved.

## Failure modes

| Symptom | Cause | Fix |
| --- | --- | --- |
| `Three-point circle needs three non-collinear, distinct points.` | collinear or duplicated input points | pick three points off a line |
| radius far larger than expected | points almost collinear (valid but ill-conditioned) | move a point, or build from centre + radius |
| circle solves but the profile will not extrude | `UNDERDEFINED` circle moved off the region you expect | pass `pin: "origin"` |
| `Some dimension expressions could not be evaluated` | dimension written without `labelRatio`/`labelAngle` | use the builder's `DIAMETER`/`RADIUS` shapes verbatim |
| `400` on the sketch call | centre/radius omitted in `center` mode, or `through` not length 3 | match the mode to the inputs |

## Reference run

- Three-point circle, `through: [[0, 0], [100, 0], [0, 60]]` → centre (50, 30), radius 58.3095 mm;
  extruded 10 mm: bbox **116.619 × 116.619 mm**, volume **106 814 mm³**, 1 body, `UNDERDEFINED`.
- Centre form, `center: [0, 0]`, `radius: 25`, `dimension: "radius"`, `pin: "origin"` →
  `WELL_DEFINED`; extruded 10 mm: bbox **50 × 50 mm**, volume **19 635 mm³**, 1 body.
- Collinear `through: [[0, 0], [10, 0], [20, 0]]` → rejected before the API call with the message
  above; no feature created.
