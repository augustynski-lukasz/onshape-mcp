# Classify a `429` before changing anything

applies_to: specific: `429 Too many requests` on `/features`, or a tool call that appears to hang
tools: none (curl) — then onshape_measure / onshape_request to confirm the budget is back
requires: `/home/hermes/mcp/onshape-rest/server.env` with `ONSHAPE_ACCESS_KEY`, `ONSHAPE_SECRET_KEY`

## When to use / not use

- Use when a modelling call takes minutes, or returns "Too many requests".
- Do not retry first: the server retries with backoff internally, which looks like a hang and keeps
  the window saturated.

## Procedure

1. Read the headers instead of the body:

   ```bash
   set -a; . /home/hermes/mcp/onshape-rest/server.env; set +a
   curl -s -o /dev/null -D - -u "$ONSHAPE_ACCESS_KEY:$ONSHAPE_SECRET_KEY" \
     "https://cad.onshape.com/api/partstudios/d/<did>/w/<ws>/e/<eid>/features" \
     | grep -iE '^(HTTP|retry-after|x-rate-limit)'
   ```

2. Classify:

   | Response | Meaning | Action |
   | --- | --- | --- |
   | `200`, `x-rate-limit-remaining: N` | budget left | the problem is the payload, not the limit |
   | `429`, `retry-after: S` | this endpoint's window is spent | stop; return after S seconds |
   | `429` on `/features` but `200` on `/users/sessioninfo` and `/documents/.../elements` | endpoint-specific window, not an account block | as above |
   | `402` | annual allocation exhausted | wait for the cycle or another account |

3. Confirm the three counters are different things:
   - annual: metadata MCP `get_api_usage` (Free = 2 500/cycle; exhausted ⇒ `402`);
   - per-endpoint: `X-Rate-Limit-Remaining` on every response;
   - read vs write inside `/features`: reads ≈ 100 per window, writes far more.

## Parameters

| Name | Meaning |
| --- | --- |
| `retry-after` | seconds until **that endpoint's** counter resets (measured 69 905 s ≈ 19 h 25 min) |
| `x-rate-limit-remaining` | calls left on that endpoint in the current window (measured 100 at reset) |

## Verify

Re-run step 1: `200` with a positive `x-rate-limit-remaining` means the window is back. Only then
run a modelling script.

## Failure modes

| Symptom | Cause | Fix |
| --- | --- | --- |
| call hangs for minutes | server retries 429 with backoff | treat as budget spent, stop calling |
| `429` in a browser session too | windows are per account, not per auth method | same fix |
| budget drains after a build | `validate: true` reads `/features` after every feature | batch the build, `validate: false`, one `measure` at the end |
| `402` | annual limit | not a rate window; no amount of waiting within a day helps |

## Reference run

After a day of builds: `GET /features` → `429`, `x-rate-limit-remaining: 0`, `retry-after: 69905`,
while `/elements` → `200` (remaining 8901) and `/sessioninfo` → `200` (remaining 3000).
Next morning: `200`, remaining 100; after 12 reads, 88. The same day, ~60 `POST /features` in one
build script raised no 429.
