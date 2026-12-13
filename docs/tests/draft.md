# `onshape_draft` — PASS

Checked 2026-12-13 in a document of its own, inside the **Tests** folder
(`parentId 22d43a893b69da87fba47a3a`).

| item | value |
| --- | --- |
| document | `4887e5ed436b0f8affa3c485` — *Test draft* |
| workspace | `cd530277d7dcc346e0650618` |
| part studio | `90a6ebf7ed56d6549d928365` |
| url | https://cad.onshape.com/documents/4887e5ed436b0f8affa3c485/w/cd530277d7dcc346e0650618 |

## What was built

A 40 × 40 × 40 box: rectangle on the Top plane (sketch normal `[0, 0, 1]`), extruded 40 mm.
`onshape_get_body_details` gave six planar faces; the two whose normal is parallel to the sketch
normal are the caps (at z = 0 and z = 40 m×10⁻³), the other four are the sides.

`onshape_draft` with `neutral_face_id` = the cap at z = 0 (`JHG`), `face_ids` = the four sides
(`JHW`, `JHC`, `JHO`, `JHS`), `angle` = 3.

## Result

| | value |
| --- | --- |
| volume before | 64 000 mm³ |
| volume after | **70 943 mm³** (+6 943) |
| predicted, four faces drafted *outward* at 3° | **70 943 mm³** |
| predicted *inward* | 57 526 mm³ |

The measured volume matches the outward prediction to the cubic millimetre, so the draft is real
geometry, not an accepted feature id.

## What this taught

1. **The draft goes outward by default.** `pullDirection: false` tapers away from the neutral face.
   The tool's `opposite_direction` now maps to the spec's `pullDirection` parameter.
2. **The parameter id in the builder was wrong.** It sent `oppositeDirection`, which the spec does not
   declare (`specs/draft.md`: `pullDirection`), and an unknown parameter id is dropped without an
   error — a silent way to lose a direction flag. Fixed and covered by a unit test.
3. **`onshape_create_document` needed `parentId`, not `folderId`.** The REST body parameter is
   `parentId` ("the folderId of the containing folder"); `folderId` is accepted and ignored, which put
   the first three test documents in *Owned by me*. Fixed; the document above really is in Tests.
4. A box has **two faces per axis**, so "the axis with two faces" cannot identify the caps — the
   sketch plane normal can.

## Re-run

```
ONSHAPE_MCP_RUN=/home/hermes/mcp/onshape-rest/run.sh python3 scripts/test-draft.py
```

Each run creates a fresh document in Tests (a second draft on an already drafted box would not
reproduce the prediction).
