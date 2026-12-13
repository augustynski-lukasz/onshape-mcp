# Per-tool tests

One document per tool, created inside the Onshape **Tests** folder
(`parentId 22d43a893b69da87fba47a3a`), one report per tool here. Tools that genuinely depend on each
other may share a document, but the default is one tool = one document so that a failure points at a
single thing.

| tool | report | result |
| --- | --- | --- |
| `onshape_draft` | [draft.md](draft.md) | PASS — 64 000 → 70 943 mm³ (four faces at 3°) |
| `onshape_thicken` | [thicken.md](thicken.md) | PASS — 4 800 mm³, after fixing a bare-`BTMFeature` envelope |
| `onshape_revolve` | [revolve.md](revolve.md) | PASS — 100 531 mm³ tube |
| `onshape_chamfer` | [chamfer.md](chamfer.md) | PASS — 64 000 → 63 500 mm³ |

Run a check with:

```
cd scripts && ONSHAPE_MCP_RUN=/home/hermes/mcp/onshape-rest/run.sh python3 test-<tool>.py
```

Each run creates a fresh document in Tests — a second feature on an already modified body would not
reproduce the analytic answer.

**Criterion.** A tool passes only when the model changes by the predicted amount: an exact volume, a
body count, a bounding box. A returned feature id, `creationApplied: true` or `featureStatus: OK` is
not evidence — `thicken` returned all of those while creating nothing.

**Tolerance.** Compare against the analytic answer to within 1 mm³, never a percentage: a 1 % window
on a 64 000 mm³ body is 640 mm³, which is more than the chamfer under test and let an empty run print
PASS once.
