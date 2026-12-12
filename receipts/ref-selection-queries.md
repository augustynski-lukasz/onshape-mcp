# Select entities the way each feature expects (queries)

layer: ref
applies_to: generic
tools: onshape_get_body_details, onshape_get_features, onshape_describe_feature, onshape_add_spec_feature, onshape_add_feature
requires: ids of the entities or the features that made them
depends_on: ref-native-feature-specs

## When to use / not to use

- Use when: a feature call returns `creationApplied: true` and `featureStatus: OK` **but the model does
  not change**. That is the signature of a selection query that resolved to nothing.
- Use when: writing any `query`-typed parameter by hand.
- Do not use when: the parameter is an id list the tool already converts (`onshape_fillet`,
  `onshape_shell`, …) — those builders already pick the right form.

## The three encodings, and what each is for

| Encoding | Payload | Resolves |
| --- | --- | --- |
| geometry id list | `{"btType": "BTMIndividualQuery-138", "geometryIds": ["JHG"]}` | some features (the loft's profile array read back this way) — but a short id from `onshape_get_body_details` often collapses to nothing |
| deterministic id list | `{… "deterministicIds": ["JKB"]}` | most edge/face selections: `onshape_fillet`, `onshape_shell` |
| FeatureScript statement | `{… "queryString": "query = qCreatedBy(id + \"<fid>\", EntityType.EDGE);"}` | the reliable form when ids are ambiguous; also the only form that survives a feature rename |

## How to tell what happened

`onshape_get_features` returns the **stored** feature. Read the query back and look at it:

- resolved: `deterministicIds: ["JKB"]` and a real `queryString`;
- empty: `deterministicIds: []` with
  `queryString: 'query=qCompressed(1.0,"…$QueryTypeS7$NOTHING",id);'`.

The second one is the trap: nothing errors, the feature reports OK, and the geometry is untouched.

## Procedure

1. Read the feature spec (`onshape_describe_feature`) and note which parameters are `query`.
2. Prefer a FeatureScript statement, scoped by the feature that created the geometry:
   `query = qCreatedBy(id + "<featureId>", EntityType.EDGE);`
   (drop the `EntityType` argument for a mixed selection).
3. For "every solid body" pass `"all"` to `onshape_add_spec_feature`, which writes
   `query = qAllModifiableSolidBodies();`.
4. Call the feature, then **read the stored query back** before believing the result.
5. Confirm with `onshape_measure` that the number that should have changed did change.

## Parameters

| Name | Typical | Effect | Failure if wrong |
| --- | --- | --- | --- |
| `EntityType.EDGE` / `FACE` / `BODY` | `EDGE` | narrows what the feature receives | a wider type lets the feature pick the wrong sub-entities |
| short ids (`JHG`) | from `onshape_get_body_details` | may not resolve outside that response | silently empty query |
| `feature:<fid>` (in the server's own tools) | a sketch or feature id | rewritten to `qCreatedBy(…)` | a bare id is sent instead and resolves to nothing |

## Verify

1. `onshape_get_features` → the stored query is non-empty (`deterministicIds` populated or a
   `queryString` that is not `qCompressed(…NOTHING…)`).
2. `onshape_measure` → the expected volume/bbox change.
3. `onshape_validate_part_studio` → body count as intended.

## Failure modes

| Symptom | Cause | Fix |
| --- | --- | --- |
| call OK, model unchanged | query resolved to nothing | rewrite as `qCreatedBy(id + "<fid>", EntityType.EDGE)` and re-read |
| `deterministicIds: []` in the stored feature | short id in `geometryIds`/`deterministicIds` | use the feature-scoped query |
| feature ERROR with a query that looks right | selection includes entities the feature cannot consume (a plane where a face is expected, an open profile where a region is required) | narrow with `EntityType` or pick the entity class the spec names |
| same call works for one feature and not another | each feature reads queries differently (loft guides vs fillet edges) | read a working payload of that feature from a public document — skeletons are in `ref-feature-payload-skeletons.md` |

## Reference run

- Loft guide referenced by short id → stored `deterministicIds: []`,
  `qCompressed(… "NOTHING")`; the loft built **unguided**. Referenced as
  `feature:<sketchFeatureId>` → stored `deterministicIds: ["JKB"]` and
  `qCreatedBy(id + "FzbpKXfS3xvEY17_0", EntityType.EDGE)`.
- `onshape_add_spec_feature` with `parts: "all"` and `profiles: ["feature:<fid>"]` was accepted for a
  rib (`creationApplied: true`) while the volume stayed 100 000 mm³ — an example of form 3 being
  needed *and* the feature still requiring a different entity class than TRIED so far. Treat rib as
  unverified until a build changes its volume.
