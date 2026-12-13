# API rate limits: the three counters and the headers that expose them

layer: ref
applies_to: specific: this account/server pair (`onshape_rest`, API keys, Free plan)
tools: none directly — `curl` against the API, and the metadata MCP's `get_api_usage`
requires: `/home/hermes/mcp/onshape-rest/server.env` with `ONSHAPE_ACCESS_KEY`, `ONSHAPE_SECRET_KEY`
depends_on: —

Three independent budgets exist. Confusing them produces the wrong remedy.

| Counter | Where it shows | Limit seen here | Exhausted means |
| --- | --- | --- | --- |
| annual allocation | metadata MCP `get_api_usage` | 975 of 2 500 used in a heavy day | `402`, never `429` |
| per-endpoint window | `x-rate-limit-remaining` on every response | ~100 per window on `GET /features` | `429` + `retry-after` |
| read vs write on `/features` | same header, separate allowance | reads ≈100/day; dozens of writes pass | reads fail, writes still work |

Reading the headers:

```bash
set -a; . /home/hermes/mcp/onshape-rest/server.env; set +a
curl -s -o /dev/null -D - -u "$ONSHAPE_ACCESS_KEY:$ONSHAPE_SECRET_KEY" \
  "https://cad.onshape.com/api/partstudios/d/<did>/w/<ws>/e/<eid>/features" \
  | grep -iE '^(HTTP|retry-after|x-rate-limit)'
```

## Interpretation table

| Response | Meaning |
| --- | --- |
| `200` + remaining > 0 | budget available; a failure is in the payload |
| `429` + `retry-after: S` | this endpoint's window spent; return after S seconds |
| `429` on `/features`, `200` on `/users/sessioninfo` and `/documents/.../elements` | endpoint-specific window, not an account block |
| `402` | annual allocation; waiting within the day does not help |

## Consequences for call design

- Reads are the scarce resource: `validate: true` performs a read after every write.
- Batch a build into one script; dozens of `POST /features` are cheap, each `GET /features` is not.
- Responses with 4xx do not consume the annual quota, but they do occupy the endpoint window.
- The server retries a 429 with backoff, so an exhausted window looks like a hanging call.

`retry-after` is the only reliable answer to "when does it come back": the same endpoint recovered
after 19 h in one measurement and after 16 min in another, and neighbouring endpoints were serving
normally during both.

## Reference runs

**Heavy build day.** `GET /features` → `429`, remaining 0, `retry-after: 69905` (~19 h 25 min);
`/elements` → `200` remaining 8901; `/sessioninfo` → `200` remaining 3000.
After the reset: `200`, remaining 100; after 12 reads, 88; ~60 writes in one build script raised no
429.

**Which bucket actually runs out (2026-12-13, later the same day).** `GET …/features` → `429`,
remaining 0, `retry-after: 76374`; `…/featurespecs` → 200 with **80** left (its own small bucket);
`…/bodydetails` → 200 with 420; `…/massproperties` → 200 with 3000; `GET /documents` → 200 with 1000.
So a blocked `features` does **not** block measurement, topology, specs or document listing.

**Every write costs two calls in that bucket.** `addPartStudioFeature` re-reads the whole feature list
after the POST to read `featureStatus` (`validateFeature` → `getFeatures`), so one tool call with
validation enabled is a POST plus a GET on the same endpoint family. Pass `validate: false` for batch
builds and verify with `bodydetails`/`massproperties` instead — those sit in different buckets.

`ONSHAPE_VALIDATE=0` in the server environment makes that the default for every write, and the
per-tool test scripts set it. What is lost: `featureStatus` is no longer read back, so a feature that
regenerates in ERROR or does nothing only shows up in the measurement (or in the UI). What is kept:
one call per write instead of two, and the option to check a batch manually at the end with a single
`onshape_get_features`.

**Same hour, five endpoints (2026-12-13).** `GET /features` → `429`, remaining 0,
`retry-after: 992` (~16 min); `…/bodydetails` → `200`, remaining **473 of 500**;
`…/massproperties` → `200`, remaining **3000**; `…/shadedviews` → `200`, remaining **500**;
`GET /documents/<did>` → `200`, remaining **3000**. Only the features bucket was blocked — which is
why a verification pass that avoids `get_features` keeps running while the UI-facing calls fail.

## 402 "API limit exceeded" is not a 429

Measured 2026-12-13 after a day of per-tool tests:

```
GET /api/v6/documents                     -> 402
GET /api/v6/documents/d/<did>/workspaces  -> 402
GET /api/v6/partstudios/.../massproperties -> 402
GET /api/v6/partstudios/.../featurespecs   -> 402
GET /api/v6/users/sessioninfo             -> 200
```

Every data endpoint answers `402 {"message": "API limit exceeded"}` with no `retry-after`, no
`x-rate-limit-remaining` and no document list, while `sessioninfo` still works — this is the account's
**API allowance**, not a per-endpoint window. A 429 is a bucket that refills in minutes or hours; a 402
means the plan's calls are spent and nothing but the session endpoint answers until it renews.

Practical consequence: the per-tool test scripts each cost 8–15 calls (document, sketch, feature,
topology read, evaluation), so a full pass over twenty tools can consume a noticeable share of a free
plan's annual allowance. Budget the passes, reuse one document per tool instead of rebuilding it, and
prefer `bodydetails`/`sketch on the patch` over FeatureScript evaluation.
