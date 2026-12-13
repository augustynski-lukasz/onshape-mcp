# Payload skeletons for the features with no dedicated tool

layer: ref
applies_to: generic
tools: onshape_add_feature, onshape_describe_feature, onshape_get_parts, onshape_get_body_details
requires: nothing — these were read back from public documents
depends_on: ref-selection-queries

## Status

`splitPart` is verified end to end (`proc-split-bodies.md`) and `moveFace` by measurement.
`rib`, `wrap`, `fill` and `boundarySurface` have dedicated tools built from these skeletons but
**no verified run yet** — treat their output as unconfirmed until one build changes the geometry.
`sweep`, `loft`, `extrude`, `revolve`, `fillet`, `shell`, `draft` have their own builders.

## When to use / not to use

- Use when: writing `rib`, `splitPart`, `wrap`, `fill`, `boundarySurface`, `thicken` by hand.
- Use when: `onshape_add_spec_feature` refuses an **array** parameter — the item shape is here.
- Do not use when: a dedicated tool exists (`extrude`, `loft`, `sweep`, `fillet`, `shell`, `draft`).

## Where these come from

Each skeleton below was read from a **working public document** with

```
GET /api/partstudios/d/{did}/w/{ws}/e/{eid}/features
```

That call works on public documents even with a free account, and it is the only reliable source for
array item internals. Four of the five features were verified to exist and produce geometry in their
own documents; none of them is verified yet through this server.

## A feature validates its ENTIRE parameter list

`"Parameter <id> in feature … does not match its feature spec"` almost never means "a value is wrong".
It means the parameter list is incomplete or an array item has the wrong parameters. Measured on
`fill` and `boundarySurface`, both of which had never produced geometry:

- **Fill** needs all eleven parameters, in order: `preselectedEntities`, `surfaceOperationType`,
  `edges`, `addGuides`, `guideEntities`, `constraintMode`, `sampleSize`, `showIsocurves`,
  `curveCount`, `defaultSurfaceScope`, `booleanSurfaceScope`. `sampleSize`/`curveCount` are
  **integers**.
- **A fill item has three parameters**: `continuity`, `adjacentFaces`, `entities`.
- **A boundary-surface profile item has five**: `uProfileEntities`, `uCondition`, `uMagnitude`,
  `uReference`, `uDirection` — the last one is invisible in a working document that stores the item
  with four.
- **Condition defaults differ from the obvious guess**: boundary surface wants `BSurfEndDerivativeType:
  DEFAULT`, not `NONE`; item query lists carry `"filter": null`; a reference query is an **empty
  list**, not one query with no ids.

Read `specs/<feature>.md` (or the `featurespecs` dump directly — it carries the item specs under the
array parameter's `parameters`) before writing a payload by hand, and compare against one working
document.

## Silent no-ops: values that are legal but do nothing

An accepted feature that changes no measurement is the other failure mode. Measured causes:

| Feature | Cause | Fix |
| --- | --- | --- |
| `wrap` | `defaultScope: false` — an ADD/REMOVE wrap has no target body | send `defaultScope: true` or `booleanScope` with body ids |
| `rib` | `ribExtrusionDirection: PARALLEL_TO_SKETCH_PLANE` (the default) on a line lying in the sketch plane — the rib gets zero width | `NORMAL_TO_SKETCH_PLANE` |
| `draft` | `oppositeDirection` is not a parameter of `draft`; the flag is `pullDirection` | send `pullDirection` |
| `fill`, `wrap`, `boundarySurface` | the result is a **sheet body**, invisible to `bodydetails` and `massproperties` | count `qBodyType(qCreatedBy(fid, BODY), BodyType.SHEET)` and `evArea` |

## Common shape

Every query in these features is `BTMParameterQueryList` → `BTMIndividualQuery` over
**`geometryIds`** (short ids such as `JHD` for a body, `JKD` for a construction plane). Feature-scoped
`queryString` forms (`qCreatedBy`, `qSketchRegion`) are accepted too, but the UI itself writes ids.

## rib

```json
{"bodyType": …, "profiles": query, "parts": query, "thickness": quantity,
 "ribExtrusionDirection": enum(PARALLEL_TO_SKETCH_PLANE|NORMAL_TO_SKETCH_PLANE),
 "oppositeDirection": bool, "hasDraft": bool, "draftAngle": quantity,
 "extendProfilesUpToPart": bool, "mergeRibs": bool}
```

Real values seen: `profiles` = one sketch region (`['JMB']`), `parts` = **two** bodies in the same
query list (`['JKD']`, `['JHD']`), `thickness` a quantity, `oppositeDirection: true`.

## splitPart

```json
{"splitType": enum(PART|FACE), "targets": query, "tool": query,
 "keepTools": bool, "faceTargets": query, "faceTools": query}
```

Real values: `targets` = body id (`['JHD']`), `tool` = construction plane id (`['JKD']`); the face
variants stay as empty query lists rather than being omitted.

## wrap

```json
{"resultType": enum(SOLID|SURFACE), "operationType": enum(NEW|ADD|REMOVE|INTERSECT),
 "source": query, "destination": query, "flipAlignment": bool, "trim": bool,
 "customAnchors": bool, "sourceAnchor": query, "destinationAnchor": query,
 "angle": quantity, "uShift": quantity, "vShift": quantity, "thickness": quantity,
 "oppositeDirection": bool, "booleanScope": query}
```

Real values: `source` = eight faces in one query list (the wrapped pattern), `destination` = the
target face, `operationType: REMOVE`.

## fill

```json
{"preselectedEntities": query, "surfaceOperationType": enum(NEW|ADD),
 "edges": array of {entities: query, continuity: enum(G0|G1|G2)},
 "addGuides": bool, "guideEntities": query, "constraintMode": enum(PRECISE|…),
 "sampleSize": quantity, "showIsocurves": bool, "curveCount": quantity}
```

The `edges` **array item** carries `entities` *and* `continuity` — that pair is what the spec does not
tell you, and why `onshape_add_spec_feature` refuses the parameter.

## boundarySurface

```json
{"surfaceOperationType": enum(NEW|ADD),
 "uProfilesArray": array of {uProfileEntities: query, uCondition: enum, uMagnitude: number, uReference: query},
 "vProfilesArray": array of {vProfileEntities: query, vCondition: enum, vMagnitude: number, vReference: query}}
```

Real values: two U profiles (`MATCH_CURVATURE` with magnitude 2, and `NORMAL_TO_PROFILE` with
magnitude 1), two V profiles (`NORMAL_TO_PROFILE`, magnitude 1 each). The `*Reference` entries are
empty query lists when unused — present, not omitted.

## thicken

```json
{"operationType": enum(NEW|ADD|REMOVE|INTERSECT), "entities": query, "midplane": bool,
 "thickness1": quantity, "oppositeDirection": bool, "thickness2": quantity,
 "thickness": quantity, "keepTools": bool, "booleanScope": query}
```

Real values: eight surface faces in one `entities` query list, `thickness1` set, `thickness2` zero.

## Parameters

| Name | Typical | Effect | Failure if wrong |
| --- | --- | --- | --- |
| `geometryIds` | `["JHD"]` (body), `["JKD"]` (plane) | which entities the feature consumes | an id from another document/microversion resolves to nothing |
| `asVersion` | `V660_…` | the UI writes it; omitting it is accepted | an old value can change parameter semantics |
| empty query lists | `[]` | keep the parameter present with no selection | omitting a parameter the feature expects fails the spec check |

## Verify

1. `onshape_get_features` → the new feature reports OK **and** its query lists are non-empty.
2. `onshape_measure` → the number that should change, changed (body count, volume, bbox).
3. Anything else is the silent no-op described in `ref-selection-queries.md`.

## Reference run

Read from public documents: `splitPart` (doc `00953f5f…`), `wrap` (`07d746e9…`), `fill`
(`0cc2b68b…`), `rib` (`105b04ed…`), `boundarySurface` (`23cf07b0…`), `thicken` (`13d03def…`).
All five skeletons above are transcriptions of those stored features, not reconstructions.
