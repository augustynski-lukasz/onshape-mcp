# Give a loft guides and end conditions

layer: proc
applies_to: generic
tools: onshape_loft, onshape_offset_plane, onshape_sketch_circle, onshape_get_body_details, onshape_measure, onshape_request
requires: two or more closed sections, in order; guides already present in the model
depends_on: ref-native-feature-specs, proc-multi-section-loft

## When to use / not to use

- Use when: a loft has to follow a specific curve (a blade edge, a duct wall) instead of the shortest
  path between sections, or when the surface must leave a section tangentially.
- Use when: sections have different vertex counts and the surface arrives twisted.
- Do not use when: a single profile has to rotate along a path — that is a sweep with twist
  (`proc-sweep-twist-and-helix.md`).
- The plain chain of sections is `proc-multi-section-loft.md`; this file only adds guides and end
  conditions on top of it.

## Procedure — end conditions

1. Loft the sections, passing the conditions:
   ```json
   {"doc": "<did>", "ws": "<ws>", "elem": "<eid>", "name": "Loft",
    "sections": ["<s1>", "<s2>"], "start_condition": "tangent_to_profile",
    "end_condition": "tangent_to_profile"}
   ```
   Accepted values: `default`, `normal_to_profile`, `tangent_to_profile`, `match_tangent`,
   `match_curvature`. Magnitudes default to 1.
2. Expect `featureStatus: "OK"`.

## Procedure — guides

1. Build the guide as a **sketch curve or model edge**. A sketch region is *not* accepted in the
   guides slot (`Parameter guidesArray … does not match its feature spec`); the item takes a plain
   `BTMIndividualQuery`.
2. **Refer to the guide by its feature, not by a body-details id.** A short id such as `JKF` — even
   copied into `geometryIds` — is stored as `deterministicIds: []` with
   `qCompressed(… "NOTHING")`, so the guide list reads back empty and the loft is silently
   unguided. Pass `feature:<sketchFeatureId>` instead; the stored query then carries a real
   `deterministicIds` (`["JKB"]`) and `queryString: qCreatedBy(id + "<fid>", EntityType.EDGE)`. Check
   the read-back before trusting a guided loft.
3. Loft with `guides`:
   ```json
   {"doc": "<did>", "ws": "<ws>", "elem": "<eid>", "name": "Guided loft",
    "sections": ["<s1>", "<s2>"], "guides": ["JKF"]}
   ```
4. Each guide item must carry **three** parameters — omitting any one fails the whole array:
   ```json
   {"btType": "BTMArrayParameterItem-1843", "parameters": [
     {"btType": "BTMParameterQueryList-148", "parameterId": "guideEntities",
      "queries": [{"btType": "BTMIndividualQuery-138", "geometryIds": ["JKF"]}]},
     {"btType": "BTMParameterEnum-145", "enumName": "LoftGuideDerivativeType",
      "value": "DEFAULT", "parameterId": "guideDerivativeType"},
     {"btType": "BTMParameterQuantity-147", "expression": "1.0",
      "parameterId": "guideDerivativeMagnitude"}]}
   ```

## Parameters

| Name | Typical | Effect | Failure if wrong |
| --- | --- | --- | --- |
| `start_condition` / `end_condition` | `tangent_to_profile` | how the surface leaves the first/last section | enum values must match the spec list; the stored enum name is `LoftEndDerivativeType` |
| `start_magnitude` / `end_magnitude` | 1 | strength of that condition | 0 collapses the effect |
| `guides` | `feature:<id>` | pulls the surface onto a curve | a short geometry id collapses to an empty query; the loft then builds unguided |
| `match_connections` | false | pairs section vertices explicitly | leaving it off is what lets sections twist |

## Verify

1. `onshape_get_features` → `featureStatus == "OK"`.
2. `onshape_measure` → the guided loft produces its own body; its volume should match the analytic
   value for the intended surface (for two equal circles it is `π r² h`).
3. For conditions: the volume changes slightly against the straight loft (measured 73 304 → 72 270
   mm³ for tangent ends on a 20→10 mm cone over 100 mm), and the body count stays 1.

## Failure modes

| Symptom | Cause | Fix |
| --- | --- | --- |
| `Parameter guidesArray … does not match its feature spec` | guide item missing `guideDerivativeMagnitude`, or a sketch-region query in the guide slot | send all three parameters and a `BTMIndividualQuery` |
| `Parameter startCondition … does not match` | wrong enum name (`LoftStartCondition` does not exist) | use `LoftEndDerivativeType` |
| loft twists between similar sections | sections have different vertex counts, or connections unpaired | split a circle into four arcs, or set `match_connections` |
| guide list reads back empty although the call returned OK | guide referenced by a short id | pass `feature:<sketchFeatureId>` |
| feature ERROR / 0 bodies after the query resolves | guide does not touch every section, or lies outside their planes | extend the guide past both sections |

## Reference run

- Two circles r20 → r10 on planes 100 mm apart, plain loft → bbox 40 × 100 × 40 mm, volume
  **73 304 mm³** (matches π·100·(400+200+100)/3), 1 body.
- Same sections with `start_condition`/`end_condition: tangent_to_profile` → **72 270 mm³**, 1 body.
- Same sections with `guides: ["JKF"]` (short id) → call accepted, loft built **unguided**: the
  stored query is `qCompressed(… "NOTHING")` and `deterministicIds` is empty. With
  `guides: ["feature:<fid>"]` the stored query resolves (`deterministicIds: ["JKB"]`,
  `qCreatedBy(…, EntityType.EDGE)`); a guided result still needs a guide that actually crosses both
  sections, which this test geometry did not produce.
- A guide item missing `guideDerivativeMagnitude` is rejected with
  `HTTP 400 … guidesArray … does not match its feature spec` — all three parameters are required.
