# Casting: draft the walls, then split for the mould

layer: app
applies_to: generic
tools: onshape_sketch_rectangle, onshape_extrude, onshape_add_spec_feature, onshape_fillet, onshape_split, onshape_measure
requires: a solid body and a plane/face to act as the neutral plane
depends_on: proc-split-bodies, ref-feature-payload-skeletons

## Status

Procedure only — **not measured**. Draft is the native `draft` feature, called through
`onshape_add_spec_feature` with the ids in `specs/draft.md`; the split half of the recipe is verified
separately (`proc-split-bodies.md`).

## When to use / not to use

- Use when: a part has to come out of a two-part mould, or a plastic part needs release angles.
- Do not use when: the walls are already vertical by design (no mould).

## Procedure

1. Extrude the pocket/outer shape without draft (`onshape_extrude`).
2. Pick the **neutral plane** — usually the parting plane; the draft pivots about it, so material is
   added on one side and removed on the other.
3. `onshape_add_spec_feature`:
   ```json
   {"feature_type": "draft", "name": "draft 2deg",
    "values": {"draftFeatureType": "NEUTRAL_PLANE",
               "neutralPlane": {"query": "query = qCreatedBy(id + \"<planeFeatureId>\");"},
               "draftFaces": ["<faceId>", "<faceId>"],
               "alongPull": true}}
   ```
   For a parting line instead of a plane: `draftFeatureType: PARTING_LINE` with `partingEdges`, and
   `partingLineSides` (`ONE_SIDED`, `SYMMETRIC`, `TWO_SIDED`).
4. `onshape_fillet` the inside corners (a casting cannot have sharp internal corners).
5. `onshape_split` along the parting plane → two bodies, each a mould half
   (`proc-split-bodies.md`).
6. `onshape_measure` — the volume must change: drafted walls move material.

## Parameters

| Name | Typical | Effect | Failure if wrong |
| --- | --- | --- | --- |
| `draftFeatureType` | `NEUTRAL_PLANE` | how the taper is anchored | `PARTING_LINE` needs `partingEdges` |
| `neutralPlane` | a construction plane | pivot of the taper | a plane not touching the faces gives a one-sided draft |
| `draftFaces` | the walls to taper | which faces move | drafting a face that already has a fillet fails |
| angle (the `draft` tool's own) | 1–3° | release angle | > 5° changes the part's size noticeably |
| `alongPull` | true | which side of the neutral plane | inverted draft locks the part in the mould |
| `partingLineSides` | `SYMMETRIC` | draft on both sides of the line | `ONE_SIDED` leaves one wall vertical |

## Verify

1. `onshape_measure` → volume changes after the draft (the taper adds or removes material); an
   unchanged volume means the faces were not selected.
2. `onshape_get_body_details` → the drafted faces are no longer parallel to the pull direction;
   compare the face boxes before and after.
3. After the split → **2 bodies**, volume conserved.

## Failure modes

| Symptom | Cause | Fix |
| --- | --- | --- |
| volume unchanged | `draftFaces` query resolved to nothing | pass face ids from `onshape_get_body_details` |
| draft ERROR | a filleted face selected, or the neutral plane misses the faces | draft before filleting; move the plane |
| part grows instead of shrinking | `alongPull` inverted | flip it |
| split leaves 1 body | the parting plane lies outside the body | move the plane inside |

## Reference run

None yet. Verified neighbours: the split mechanism (1 → 2 bodies, volume unchanged,
`proc-split-bodies.md`) and the fillet/volume bookkeeping (`app-enclosure-shell-and-fillet.md`).
