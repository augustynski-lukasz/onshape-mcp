# rib — a thin wall standing on an existing body

layer: tool
applies_to: generic
spec: ../specs/rib.md
verified: no — the payload regenerates OK but no measured run has added material yet
tools: onshape_add_spec_feature (feature_type: rib)
requires: an open profile (line/curve) and the bodies the rib grows from

## When to use / not use

- Use when: a wall stiffens a part or feeds material to a boss, and the wall is only meaningful against
  the body it stands on.
- Use cases:
  - Gusset between a boss and a base plate
  - Stiffening ribs inside a moulded enclosure
  - Cooling fins on a printed heat sink base
  - Web between two walls of a casting
  - Stop rib inside a box
- Do not use when: the wall does not touch a body (extrude a thin plate), or the rib is a full wall of
  constant thickness (thicken).

## Minimal call

`rib` has no dedicated tool; it goes through the spec-feature path:

```json
{"doc": "<did>", "ws": "<ws>", "elem": "<eid>", "feature_type": "rib", "name": "rib",
 "values": {"profiles": {"query": "query = qCreatedBy(makeId(\"<lineSketch>\"), EntityType.EDGE);"},
            "parts": ["<bodyId>"], "thickness": 10,
            "ribExtrusionDirection": "NORMAL_TO_SKETCH_PLANE",
            "extendProfilesUpToPart": true}}
```

## What matters

| Parameter | Typical | Effect | Wrong value |
| --- | --- | --- | --- |
| `ribExtrusionDirection` | NORMAL_TO_SKETCH_PLANE | the thickness direction | **PARALLEL_TO_SKETCH_PLANE (the spec default) turns a line lying in the sketch plane into a zero-width sliver: OK, no material** |
| `profiles` | the sketch line/curve | what the rib follows | a closed profile is a wall, not a rib |
| `parts` | the body it stands on | the rib merges into these | an empty `parts` gives no target |
| `thickness` | 3–10 mm | the wall thickness | 0 is accepted and builds nothing |

## Verify

The volume must rise by roughly `rib length inside the body × rib height × thickness`. There is no
closed-form answer for an arbitrary profile, so the check is directional (volume up, bbox grows in the
rib direction) plus a `featureId`.

If the volume does not move while the feature reports OK, suspect the extrusion direction and the
`parts` selection before anything else.

## Failure modes

| Symptom | Cause | Fix |
| --- | --- | --- |
| OK, no material | `PARALLEL_TO_SKETCH_PLANE` on a line in the sketch plane | `NORMAL_TO_SKETCH_PLANE` |
| OK, no material (again) | `parts` empty or not resolving | pass body ids from `bodydetails` |
| rib floats beside the body | the profile does not touch the part | `extendProfilesUpToPart: true`, or extend the line |
| `does not match its feature spec` | a parameter from the spec list missing | the rib spec has ten parameters — read `specs/rib.md` |

## Related

- `../specs/rib.md`
- `../app-ribbed-bracket.md`
- `../ref-feature-payload-skeletons.md`
