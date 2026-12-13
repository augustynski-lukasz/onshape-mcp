# Verification report — latest run

Snapshot of `scripts/verify-tools.py` against a live Part Studio on a **free** Onshape account.
Every check builds the smallest model that exercises a tool and then looks at a number: body count,
volume, bounding box, curve length. The returned status is ignored on purpose — a call that reports
`creationApplied: true` and changes nothing counts as a failure here.

```
ONSHAPE_MCP_RUN=/path/to/run.sh python3 scripts/verify-tools.py --doc <did> --ws <wsid>
```

Chronology of the runs and what each one corrected: [`verification-log.md`](verification-log.md).

## Results

| check | expected | measured | verdict |
| --- | --- | --- | --- |
| `onshape_split` | 1 body → 2 | bodies **2**, volume 200 000 mm³ unchanged | **PASS** |
| `onshape_delete_bodies` | the body disappears | bodies **0** | **PASS** |
| `onshape_intersection_curve` | a curve with a measurable length | **49.44 mm** (`evLength`) | **PASS** |
| `onshape_construction_plane` (`CURVE_POINT`) | a plane a sketch can land on | sketch on it solves `UNDERDEFINED` | **PASS** |
| `onshape_sweep` along that 3D curve | body count increases | bodies **2 → 3**, volume **+1 398 mm³** | **PASS** |
| `onshape_wrap` | volume changes by the wrapped pattern | 283 743 → **283 743 mm³** | **FAIL** |
| `rib` (native, via `add_spec_feature`) | volume grows by the rib | 200 000 → **200 000 mm³** | **FAIL** |

**5 of 7.**

## What the passes mean for the recipes

- `split` and `delete_bodies` are confirmed, so the recipes that depend on them — the enclosure, the
  spring, the casting — rest on verified steps.
- The pipe along a 3D curve is solved end to end: the curve is made and measured, a usable plane is
  placed on it, and the swept tube's volume matches `π · r² · L` to the cubic millimetre
  (`app-pipe-along-3d-curve.md`, `scripts/pipe-along-curve.py`).

## What still fails

**`onshape_wrap`** — two bodies, no volume delta, with source and destination faces taken straight from
`onshape_get_body_details`. Candidates: the source must be a *surface* body rather than a solid face,
or the tangent source pad makes the offset zero. A cleaner test would place the source clearly away
from the destination and wrap with `thickness` > 0.

**`rib`** — no-op with an open sketch profile in every form tried (`region:`, `feature:`,
`qCreatedBy(..., EDGE)`, with `parts` given as a body id and as `all`). Either the profile must be a
closed region, or the rib's `parts` query needs a different entity class.

Both are the same failure mode the receipts warn about: the feature is accepted and the model is
untouched.

## Housekeeping

- `onshape_get_features` lives in a small rate-limit bucket (100 calls, `retry-after` ≈ 16 min when
  exhausted) while `bodydetails` and `massproperties` are far wider. The pass therefore avoids
  `get_features` and runs with `validate: false`, which also skips the post-write validation read.
- `--only <checks>` runs a subset; `ONSHAPE_VERIFY_DEBUG=1` prints tracebacks instead of just the
  message.
