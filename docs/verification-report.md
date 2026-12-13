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
| `onshape_sweep` along that 3D curve | body count increases | bodies **2 → 2** | **FAIL** |
| `onshape_wrap` | volume changes by the wrapped pattern | 283 743 → **283 743 mm³** | **FAIL** |
| `rib` (native, via `add_spec_feature`) | volume grows by the rib | 200 000 → **200 000 mm³** | **FAIL** |

**4 of 7 passed.** The three failures are all the same failure mode: the feature is accepted and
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

**`sweep` along a 3D curve** — the profile sits on the plane, the path query resolves (the curve has a
measured length), and the sweep still adds no body. Ruled out so far: a `PIERCE` relation, `trimEnds`,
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
