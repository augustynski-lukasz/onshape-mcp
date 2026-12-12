# Give a swept shape its twist, and build a helix path

layer: proc
applies_to: generic
tools: onshape_sweep, onshape_helix, onshape_sketch_rectangle, onshape_sketch_line, onshape_sketch_circle, onshape_extrude, onshape_get_body_details, onshape_measure
requires: a profile sketch normal to the path start, and a path sketch
depends_on: ref-native-feature-specs

## When to use / not to use

- Use when: a profile has to rotate as it travels (a blade's pitch, a twisted bar, a rifled bore).
- Use when: a helix is needed as a sweep path, or as a pitch reference for placing sections.
- Do not use when: the section must also change *shape* along the span — that is a loft with guide
  curves, or a variable-section sweep.

## Procedure — sweep with twist

1. `onshape_sketch_rectangle` (or any profile) on a plane **normal to the path start**. For a path
   along +Y, put the profile on `Top`.
   ```json
   {"doc": "<did>", "ws": "<ws>", "elem": "<eid>", "plane": "Top",
    "corner1": [-10, -2], "corner2": [10, 2], "name": "prof"}
   ```
2. `onshape_sketch_line` for the path, starting at the profile plane:
   ```json
   {"doc": "<did>", "ws": "<ws>", "elem": "<eid>", "plane": "Front",
    "start": [0, 0], "end": [0, 120], "name": "path"}
   ```
3. `onshape_sweep` with the twist fields:
   ```json
   {"doc": "<did>", "ws": "<ws>", "elem": "<eid>", "profile": "<profileFeatureId>",
    "path": "<pathFeatureId>", "twist_type": "turns", "turns": 1, "ccw": true}
   ```
   `twist_type: "angle"` takes `angle` in degrees at the end of the path; `"pitch"` takes `pitch`
   in `ONSHAPE_LENGTH_UNIT` per revolution.
4. Optionally `profile_control: "lock_direction"` with `lock_direction` ids, `scale`, or
   `extend_to_full_path`.

## Procedure — helix

1. Build something to wrap: extrude a circle into a cylinder, or reuse an existing cylindrical face.
2. `onshape_get_body_details` → find the face whose `surface.btType` is `BTCylinderDescription-686`
   and read its `id`. Planes come back as `BTPlaneDescription-692`, so the filter is unambiguous.
3. `onshape_helix`:
   ```json
   {"doc": "<did>", "ws": "<ws>", "elem": "<eid>", "name": "hx",
    "axis_type": "surface", "entities": ["<faceId>"],
    "path_type": "turns", "revolutions": 3, "height": 40, "handedness": "ccw"}
   ```
   `axis_type: "axis"` takes axis ids in `entities`; `"circle"` takes a circular edge id. `path_type`:
   `turns` uses `revolutions` + `height`, `pitch` uses `pitch`, `turns_pitch` uses both.

## Parameters

| Name | Typical | Effect | Failure if wrong |
| --- | --- | --- | --- |
| `twist_type` | `turns` | selects which twist field is read | a value outside `TURNS/ANGLE/PITCH` fails the call |
| `turns` | 1 | total revolutions over the whole path | a large value with a short path self-intersects |
| `pitch` | 25 mm | axial distance per revolution | pitch and turns disagree if both are set — pick one |
| `ccw` | true | direction of the twist | mirrored blade |
| `axis_type` | `surface` | which query the helix reads | `surface` needs a cylindrical/conical face, not a plane |
| `revolutions` + `height` | 3 + 40 mm | helix length and turn count | `END_POINT` instead of `HEIGHT` requires `end_point` ids |

## Verify

1. `onshape_get_features` → the feature reports `featureStatus == "OK"` (not `ERROR`/`WARNING`).
2. `onshape_measure` → a twisted sweep keeps the same volume as the untwisted one and grows the
   cross-section bbox (the section rotates through the full turn).
3. For the helix: the feature appears in the feature list with type `helix`; a following sweep on it
   (`path` = helix feature) produces a spring-like body.

## Failure modes

| Symptom | Cause | Fix |
| --- | --- | --- |
| `does not match its feature spec` | wrong enum value or parameter id | read `specs/sweep.md` / `specs/helix.md` |
| sweep builds but does not twist | `hasTwist` false because no `twist_type` was passed | pass `twist_type` |
| helix `ERROR` on a plane face | `axis_type: "surface"` was given a planar face | use the cylindrical face, or `axis_type: "axis"` |
| twisted body self-intersects | turns × profile too large for the path length | reduce turns, or lengthen the path |

## Reference run

- Sweep, profile 20 × 4 mm on `Top`, path 120 mm along +Y: plain → bbox **20 × 4 × 120 mm**,
  volume **9 600 mm³**; with `twist_type: turns`, `turns: 1`, `ccw: true` → bbox **20.4 × 20.4 ×
  120 mm**, volume **9 599 mm³** (same material, rotated envelope).
- Helix on the cylindrical face (`BTCylinderDescription-686`, id `JHC`) of a Ø40 × 100 mm cylinder:
  `axis_type: surface`, `path_type: turns`, `revolutions: 3`, `height: 40`, `handedness: ccw` →
  `featureStatus: "OK"`.
