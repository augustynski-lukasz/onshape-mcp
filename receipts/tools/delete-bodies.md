# delete bodies — remove construction solids

layer: tool
applies_to: generic
spec: ../specs/deleteBodies.md
verified: yes — bodies 1 → 0 on a scratch studio
tools: onshape_delete_bodies
requires: body ids or a query

## When to use / not use

- Use when: a body exists only to cut, split or position something else.
- Use cases:
  - Delete the helix carrier after a sweep
  - Remove the cutting tool after a SUBTRACTION with `keep_tools`
  - Drop the far half after a split
  - Clean up a sketch body used as a wrap source
  - Remove imported reference solids before export
- Do not use when: the body is the part — this is irreversible in the feature tree unless suppressed.

## Minimal call

```json
{"doc": "<did>", "ws": "<ws>", "elem": "<eid>", "name": "cleanup", "body_ids": ["<bodyId>"]}
```

## What matters

| Parameter | Typical | Effect | Wrong value |
| --- | --- | --- | --- |
| `body_ids` | ids from `bodydetails` | exact bodies | an id from a previous microversion may not resolve |
| `query` | FeatureScript query | deletes every match | a query matching the part deletes the part |

## Verify

The body count drops by exactly the number of ids, and the total volume drops by the sum of their
volumes — or stays the same if the deleted bodies were tools that had already been consumed.

## Failure modes

| Symptom | Cause | Fix |
| --- | --- | --- |
| body still there | the id was stale | re-read `bodydetails` |
| too much deleted | query matched live bodies | pass ids, not a query |
| later features fail | a feature referenced the deleted body | delete it after the dependent features, or suppress instead |

## Related

- `../specs/deleteBodies.md`
- `split.md`
- `boolean.md`
