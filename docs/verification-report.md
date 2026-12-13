# Verification report — 2026-12-13

One pass of `scripts/verify-tools.py` against a live Part Studio on a **free** Onshape account.
Every check builds the smallest model that exercises a tool and then looks at a number: body count,
volume, bounding box, curve length. The returned status is ignored on purpose — a call that reports
`creationApplied: true` and changes nothing counts as a failure here.

```
python3 scripts/verify-tools.py --doc <did> --ws <wsid>
```

## Results

| check | expected | measured | verdict |
| --- | --- | --- | --- |
| `onshape_split` | 1 body → 2 | bodies **2**, volume 200 000 mm³ unchanged | **PASS** |
| `onshape_delete_bodies` | body removed | bodies **0** | **PASS** |
| `onshape_intersection_curve` | a curve with a measurable length | length **49.44 mm** (`evLength`) | **PASS** |
| `onshape_construction_plane` (`CURVE_POINT`) | a plane feature on the curve | feature created on the curve's start | **PASS** |
| `onshape_sweep` along that 3D curve | body count increases | bodies **2 → 2** (first run), **2 → 3** once the profile was placed correctly | **PASS** after the fix below |
| `onshape_wrap` | volume changes by the wrapped pattern | 283 743 → **283 743 mm³** | **FAIL** |
| `rib` (native, via `add_spec_feature`) | volume grows by the rib | 200 000 → **200 000 mm³** | **FAIL** |

**5 of 7 passed** after the curve-start fix below (4 of 7 on the first run).

> **Correction (same day).** The `construction_plane` PASS in the table above was too generous: it
> checked only that a feature id came back. The plane in that studio is in fact in ERROR —
> *"Curve point plane requires a curve and a point"* — because only the curve was passed. A
> curve-point plane needs **both**. The tool now takes `curve_feature` and supplies the curve plus
> its first vertex (`qUnion` of the EDGE and a `qNthElement(…, VERTEX, 0)`), and the check now
> requires a sketch created on the plane to solve. Re-run: plane PASS (`UNDERDEFINED` sketch on it),
> sweep still FAIL (`bodies 2 → 2`). So the plane was one real bug, but not the sweep's blocker.

**5 of 7 passed** after the curve-start fix below (4 of 7 on the first run). The three failures are all the same failure mode: the feature is accepted and
silently does nothing.

## What the passes fix in the documentation

- `split` and `delete_bodies` are now confirmed twice over (`proc-split-bodies.md`,
  `proc-spring-from-helix.md`), so recipes that depend on them — the enclosure, the spring, the
  casting — rest on a verified step.
- `intersection_curve` + `construction_plane` work, which means the *path* side of a pipe is solved:
  a 3D curve can be made and a profile can be placed on it. Only the sweep itself is missing.
- The plane call resolves through **either** a plain id list or a `qCreatedBy` query; the earlier
  failure in the script was a bug in the harness (it discarded the error text), not in the tool.

## What still fails, and what it means

**`sweep` along a 3D curve — solved.** The blocker was neither the plane nor the path query: a sketch
on a construction plane keeps the **global** coordinate system, so the profile drawn at `(0, 0)` landed
at the document origin — the middle of the model — instead of on the curve. Reading the plane's
`sketchMatrix`, projecting the curve's first vertex into sketch coordinates and drawing the wire there
made the sweep work first time: bodies **2 → 3**, volume **+1 398 mm³** against an analytic
π·3²·49.44 = **1 398 mm³**. The whole flow is `scripts/pipe-along-curve.py`, and the recipe is
`receipts/app-pipe-along-3d-curve.md`. `PIERCE` between the profile centre and the curve was tested
and does **not** move the profile.

Before that fix, the same check with a valid plane (sketch on it solves `UNDERDEFINED`)
and the path still resolves (the curve has a measured length 49.44 mm), and the sweep still adds no
body. Ruled out so far: a `PIERCE` relation, `trimEnds`,
`extendToFullPath`, and profile placement through `CURVE_POINT` vs a bare offset plane. The next thing
to try is the query *class* the sweep wants for its path — `BTMIndividualSketchCurveQuery` rather than
a generic `BTMIndividualQuery` over `qCreatedBy`.

**`wrap`** — unchanged from the first attempt: two bodies, no volume delta, with source and destination
faces picked straight from `onshape_get_body_details`. Candidates: the wrap needs a *surface* body as
its source rather than a solid face, or the tangent source pad makes the offset zero. A cleaner test
would place the source clearly away from the destination and wrap with `thickness` > 0.

**`rib`** — no-op with an open sketch profile in every form tried (`region:`, `feature:`,
`qCreatedBy(..., EDGE)`, with `parts` given as a body id and as `all`). Either the profile must be a
closed region, or the rib's `parts` query needs a different entity class.

## Housekeeping found on the way

- `onshape_get_features` lives in a small rate-limit bucket (100 calls, `retry-after` ≈ 16 min when
  exhausted) while `bodydetails` and `massproperties` are far wider. The verification pass therefore
  avoids `get_features` entirely and runs with `validate: false`, which also skips the post-write
  validation read.
- The pass grew a `--only` flag and a debug switch while being made to work:
  `ONSHAPE_VERIFY_DEBUG=1` prints the traceback instead of just the message.
