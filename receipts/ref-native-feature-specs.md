# Read a feature's parameters from the API instead of guessing

layer: ref
applies_to: generic
tools: onshape_list_feature_types, onshape_describe_feature, onshape_get_feature_specs, onshape_add_feature
requires: a Part Studio (any element id works — the spec is document-wide)
depends_on: none

## When to use / not to use

- Use when: a feature has to be called that no dedicated tool covers (`helix`, `boundarySurface`,
  `fill`, `wrap`, `moveFace`, `splitPart`, `ruledSurface`, `importForeign`, …).
- Use when: a payload was rejected with "does not match its feature spec" and the parameter list is
  unknown.
- Do not use when: a dedicated tool already exists — those builders encode the same knowledge plus
  unit handling.

## Why this beats trial and error

The `featurespecs` endpoint is self-describing: for every parameter it returns `parameterId`,
`btType` (enum/bool/quantity/query/array), `defaultValue`, `options` (the complete enum value set)
and `visibilityCondition`. A payload can therefore be written once from the spec and verified with a
single live build, instead of iterating on 400s.

The raw response is tens of megabytes, so do not read it inline.

## Procedure

1. `onshape_list_feature_types` — `{doc, ws, elem}`. Expect a sorted array; 97 types in a current
   document (e.g. `helix`, `sweep`, `loft`, `boundarySurface`, `fill`, `ruledSurface`, `wrap`,
   `moveFace`, `replaceFace`, `splitPart`, `rib`, `gusset`, `frame`, `compositeCurve`,
   `projectCurves`, `intersectionCurve`, `offsetSurface`, `queryVariable`, `importForeign`,
   `importDerived`, the `sheetMetal*` family).
2. `onshape_describe_feature` — `{doc, ws, elem, feature: "sweep"}`. Expect
   `{featureType, name, parameters: [{id, type, default, options, required, conditional, name}]}`.
3. Build the payload with `onshape_add_feature` — `{doc, ws, elem, feature_type, name, parameters}`,
   naming each parameter exactly as the spec does and using only the listed enum values.
4. Verify with one live build: `onshape_get_features` → `featureStatus == "OK"`, then measure.
5. To keep the tables offline, reduce a saved dump:
   `python3 scripts/feature-specs.py <dump.json> --out specs` — writes `specs/<featureType>.md` and
   `specs/INDEX.md` from the file `onshape_get_feature_specs` spills to disk.

## Parameters

| Name | Typical | Effect | Failure if wrong |
| --- | --- | --- | --- |
| `feature` | `"sweep"` | which type to describe | unknown type returns the first known names as a hint |
| enum values | from `options` | the only accepted strings | a value outside `options` fails the whole call |
| quantities | numbers | lengths are converted from `ONSHAPE_LENGTH_UNIT`; angles in degrees | passing a converted value double-converts |

## What the spec does *not* tell you

Two things only a real payload reveals, and both cost a 400 if guessed:

1. **Array item internals.** `specs/loft.md` lists `guidesArray` but not that each item needs
   `guideEntities` + `guideDerivativeType` + `guideDerivativeMagnitude`. Read a working feature from
   any public document instead — `GET /api/partstudios/d/{did}/w/{ws}/e/{eid}/features` works for
   public documents even on a free account, and the forum is full of linked examples. That is how the
   guide item in `proc-loft-guides-and-conditions.md` was recovered.
2. **The stored enum name.** The payload's `enumName` is not always the obvious one: the loft's
   `startCondition` is `LoftEndDerivativeType`, not `LoftStartCondition`. A wrong `enumName` fails
   with `does not match its feature spec`, the same message as a wrong value.

## Verify

1. `onshape_list_feature_types` → the type is present.
2. `onshape_describe_feature` → the parameter you intend to set appears with the value you plan to
   use inside `options`.
3. `onshape_add_feature` → `featureStatus == "OK"`; `onshape_measure` → geometry matches intent.

## Failure modes

| Symptom | Cause | Fix |
| --- | --- | --- |
| `does not match its feature spec` | parameter id typo, or an enum value outside `options` | re-read the spec entry |
| `400` on a query parameter | ids given as strings where a query list is expected | wrap in `BTMParameterQueryList-148` with `BTMIndividualQuery-138` |
| a conditional parameter seems ignored | its controlling parameter is not set | set the selector (`twistType`, `axisType`, …) first |
| response too large to read | the full spec blob is tens of megabytes | use `onshape_describe_feature`, or the script on the spilled file |

## Reference run

This document's Part Studio: `onshape_list_feature_types` → **97** types. `sweep` described → 29
parameters including `hasTwist`, `twistType` (`TURNS, ANGLE, PITCH`), `turns`, `angle`, `pitch`,
`ccw`; `helix` described → 25 parameters including `axisType` (`SURFACE, AXIS, CIRCLE`), `pathType`
(`TURNS, PITCH, TURNS_PITCH`), `handedness` (`CW, CCW`). Enum names as stored: `SweepTwistType`,
`AxisType`, `PathType`, `StartType`, `EndType`, `Direction`.
