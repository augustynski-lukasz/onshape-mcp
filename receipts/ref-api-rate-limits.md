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

## Reference run

After a day of builds: `GET /features` → `429`, remaining 0, `retry-after: 69905` (~19 h 25 min);
`/elements` → `200` remaining 8901; `/sessioninfo` → `200` remaining 3000.
After the reset: `200`, remaining 100; after 12 reads, 88; ~60 writes in one build script raised no 429.
