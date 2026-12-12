# Give a loft guides and end conditions

layer: proc
applies_to: generic
tools: onshape_loft, onshape_offset_plane, onshape_sketch_circle, onshape_get_body_details, onshape_measure, onshape_request
requires: two or more closed sections, in order; guides already present in the model
depends_on: ref-native-feature-specs

## When to use / not to use

- Use when: a loft has to follow a specific curve (a blade edge, a duct wall) instead of the shortest
  path between sections, or when the surface must leave a section tangentially.
- Use when: sections have different vertex counts and the surface arrives twisted.
- Do not use when: a single profile has to rotate along a path — that is a sweep with twist
  (`proc-sweep-twist-and-helix.md`).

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

1. Build the guide as a **model edge or curve**. A sketch region is *not* accepted in the guides slot
   (`Parameter guidesArray … does not match its feature spec`); the working payload was read back
   from a public document and takes a plain `BTMIndividualQuery` over geometry ids.
2. `onshape_get_body_details` → read the guide's `id` (edges and faces both come back with short ids
   such as `JKF`).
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
| `guides` | one id per guide | pulls the surface onto a curve | a guide that misses a section returns an ERROR feature |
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
| feature ERROR with a valid payload | guide does not touch every section | extend or re-place the guide |

## Reference run

- Two circles r20 → r10 on planes 100 mm apart, plain loft → bbox 40 × 100 × 40 mm, volume
  **73 304 mm³** (matches π·100·(400+200+100)/3), 1 body.
- Same sections with `start_condition`/`end_condition: tangent_to_profile` → **72 270 mm³**, 1 body.
- Same sections r20 → r20 with a guide edge read from the first loft (`JKF`,
  `BTCircleDescription-1145`) → `featureStatus: "OK"`, second body 125 664 mm³; total 251 327 mm³.
- Before the fix the same guide call returned `HTTP 400 … guidesArray … does not match its feature
  spec` — the missing field was `guideDerivativeMagnitude`.
