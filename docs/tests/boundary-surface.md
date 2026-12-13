# `onshape_boundary_surface` — PASS (after a payload that could never validate)

Checked 2026-12-13 in its own document inside **Tests**.

| item | value |
| --- | --- |
| document | `7813dcf7753b03914ebd1964` — *Test boundary surface* |
| workspace | `7e5c2a58c4f3b2beed0683b3` |
| part studio | `4b3fa68b1431764e5f5e2a76` |
| url | https://cad.onshape.com/documents/7813dcf7753b03914ebd1964/w/7e5c2a58c4f3b2beed0683b3 |

## What was built

A 40 × 30 × 10 plate. The four edges of its y = 0 side face became the boundary: the two **horizontal**
edges as U profiles, the two **vertical** ones as V profiles. The patch has to be that face, so the
answer is 40 × 10 = **400 mm²**.

## Result

| | value |
| --- | --- |
| sheet bodies | **1** |
| patch area | **400.0 mm²** |
| solid bodies | unchanged (the patch is a separate surface) |

## Four things the spec dump settled

The tool had never produced geometry because its payload could not validate. Comparing a real document
with the `featurespecs` dump (`BTParameterSpecArray-2600` for both profile arrays) showed:

1. **A profile item has FIVE parameters**: `uProfileEntities`, `uCondition`, `uMagnitude`,
   `uReference` and **`uDirection`**. Four of them are rejected as
   *"Parameter uProfilesArray in feature … does not match its feature spec"*.
2. **The condition default is `DEFAULT`**, not `NONE` (`BSurfEndDerivativeType`).
3. **The item's query filter is `null`**, not an edge filter — the default payload carries
   `"filter": null`, and `uReference` is an **empty** query list rather than one empty query.
4. **`asVersion` is not part of the spec** for this feature even though an older document stores it;
   sending it is not needed.

The tool's `condition` argument now offers `default` instead of `none`.

## Geometry rule

The surface regenerated in **ERROR** the first time the ids were passed: the U and V profiles must
actually cross at their ends. Two horizontal edges plus two vertical edges of the same face work; two
edges of the same direction do not.

## Correction: sketch curves are not accepted, and the closed loop fooled the check

Trying to build the bridge revealed two things:

1. **Four body edges work** (the 400 mm² run above), **four sketch curves do not.** A boundary surface
   over four sketch lines is created and regenerates, but adds no body. Mixing body edges (U) with
   sketch curves (V) fails the same way, silently.
2. A closed sketch loop is itself reported as a **sheet body** of the same area as the patch would be,
   which made an earlier "1 400 mm² patch" look successful when it was only the sketch region. The
   area check has to diff the sheet set and the boundary must be made of body edges.

The bridge test therefore needs the rails to be **body edges**: two thin vertical tabs standing at
x = 0 and x = 40 give the two vertical edges, the plates give the horizontal ones, and the patch
spanning them is geometry the model did not have.

## Result of the tab bridge — geometry exists (user-verified)

**Correction.** Checked in the UI: the surface is there and correct in this document and in the window
document (`41f594a8…`). What failed was the **instrument**: enumerating sheet bodies with
`qBodyType(qEverything(EntityType.BODY), BodyType.SHEET)` did not list either patch, and
`bodydetails` only reports solids (the plate still shows 10 faces, the bridge still 4 × 6-face bodies).
So "no surface appeared" was a false negative; the tool builds these patches.

## Pending: sphere with a square hole

`scripts/test-boundary-sphere.py` builds a Ø60 sphere (half-disc revolved about its diameter), cuts a
20 × 20 square tunnel through it, patches one opening with `match_curvature` against the spherical face
and finally sketches on the patch. It is written and ready; the run is blocked because the account's API
allowance is exhausted (`402 API limit exceeded` on every data endpoint, `sessioninfo` still 200).

## The instrument that works: sketch on the patch

`onshape_sketch_circle` with `plane_feature` set to the **boundary surface feature id** creates a sketch
on the patch. On the window document:

```
sketch on patch: featureId FHnc58Pk9sTSgkC_2
sketchSolveStatus: UNDERDEFINED
sketchMatrix: [1,0,0,0, 0,-1,0,0, 0,0,-1,0.01, 0,0,0,1]     (z = 10 mm, the window face)
```

A sketch that solves on the patch proves the surface is real, sits where expected and can carry further
geometry — a stronger check than counting bodies, and it costs one write plus one read on endpoints that
are not the `features` bucket.

## Earlier reading of the same run (superseded)

Built in `22dd55ed437a23b7061e789a` (plates at z = 0..5 and 40..45, tabs at x = −1..0 and 40..41):

```
lower JHV, upper JLR, rails JOZ / JRp
boundary surface: created, creationApplied true
new sheet areas: []          (expected one 1 400 mm²)
```

The four edges are a closed loop of body edges, the feature is accepted, and **no surface appears**.

## What the 400 mm² run actually proves

Not much beyond the payload. There was **no opening** in that model: it was a solid plate and the four
profiles were the edges of one of its **existing side faces**, so the patch landed exactly on a face
that was already there. The run proves the feature validates and computes an area — it does **not**
prove the tool can create geometry the model did not have.

So the honest state is: `boundary_surface` has never produced new geometry in any measured run —

| boundary | new geometry? | result |
| --- | --- | --- |
| four edges of one existing face | no (coincident) | 400 mm² patch, measured |
| four sketch curves | yes | feature created, no surface |
| four body edges across two bodies | yes | feature created, no surface |

The next honest test is a **window in one body** (a plate with a rectangular opening cut through it):
the four rim edges belong to the same body, and a patch across them is new geometry.

That model is built: `41f594a8cd8267485a1038f9` — 60 × 60 × 10 plate, 20 × 20 window cut through,
`boundary_surface` over the four top rim edges (`JLd`, `JLV`, `JLR`, `JLZ`). The feature is accepted;
the area check is **pending** because the `featurescript` endpoint answers 429 (retry-after ~75 900 s)
while writes still go through. Open the document and look at the window: a surface closing it means the
tool works for a same-body opening; an empty window means it only ever produces coincident patches.

## Limitation of this test (found in review)

The patch is **coincident with an existing side face** — the four boundaries are the edges of a face the
plate already had. That proves the payload validates and the feature computes an area, but it does not
show the tool building something the model did not have.

A stronger test is prepared: `scripts/test-boundary-bridge.py` — two 40 × 30 plates 35 mm apart with
nothing between them, the boundary surface spanning the two facing edges (U) with two free-standing
sketch lines as rails (V), which must produce a **40 × 35 = 1 400 mm²** wall. It is blocked on the
features rate limit (`retry-after` ≈ 79 000 s on 2026-12-13) and runs as soon as the window resets.

## Not exercised

`normal_to_profile`, `tangent_to_profile`, `match_tangent`, `match_curvature` conditions and the
`magnitude`/`reference` arguments; `op: ADD`.

## Re-run

```
cd scripts && ONSHAPE_MCP_RUN=/home/hermes/mcp/onshape-rest/run.sh python3 test-boundary-surface.py
```
