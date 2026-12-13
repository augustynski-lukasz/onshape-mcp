# <tool> — <one line: what it does>

layer: tool
applies_to: generic
spec: ../specs/<tool>.md
verified: no | yes — <numbers> (<docs/tests/...>)
tools: onshape_<tool>
requires: <ids or state the caller must already have>

## When to use / not use

- Use when: <observable trigger in the part>
- Use cases:
  - <real part where this is the right tool>
  - <second one>
- Do not use when: <needs a different tool — link its receipt>

## Minimal call

```json
{"doc": "<did>", "ws": "<ws>", "elem": "<eid>", "name": "<name>", "<param>": "<value>"}
```

## What matters

| Parameter | Typical | Effect | Wrong value |
| --- | --- | --- | --- |

## Verify

<the analytic number, not the feature status>

## Failure modes

| Symptom | Cause | Fix |
| --- | --- | --- |

## Related

- `../specs/<tool>.md` — every parameter the feature accepts
- `<app receipt that uses it>`
- `<docs/tests/...>` — the measured run
