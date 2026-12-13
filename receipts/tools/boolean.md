# boolean — combine bodies

layer: tool
applies_to: generic
spec: ../specs/boolean.md
verified: partly — used in every multi-body build (hub plus blades, tool bodies); no isolated measurement yet
tools: onshape_boolean, onshape_boolean_union
requires: at least one tool body and (for SUBTRACTION) a target

## When to use / not use

- Use when: two solids must become one, or one solid must cut another.
- Use cases:
  - Union a hub and patterned blades into a single propeller
  - Subtract a cavity body from a block to make a mould
  - Intersect two swept shapes to get the shared volume
  - Trim a body with a construction solid, then delete the tool
  - Merge a rib or a boss that came in as a separate body
- Do not use when: the bodies already touch and a feature can merge them (`op: ADD` on the feature
  itself), or the goal is to keep both halves (split).

## Minimal call

```json
{"doc": "<did>", "ws": "<ws>", "elem": "<eid>", "name": "union",
 "op": "UNION", "tool_ids": ["<bodyA>"], "targets": ["<bodyB>"]}
```

`onshape_boolean_union` is the same call with `op` fixed.

## What matters

| Parameter | Typical | Effect | Wrong value |
| --- | --- | --- | --- |
| `op` | UNION | UNION, SUBTRACTION, INTERSECTION | SUBTRACTION with no `targets` cuts nothing |
| `tool_ids` vs `tools` | ids | ids are exact; a query can sweep more bodies than intended | a query that matches the target too turns the boolean into a no-op |
| `targets` | the body that survives | required for SUBTRACTION | swapping tool and target inverts the cut |
| `keep_tools` | false | keeps the tool body after the operation | true leaves duplicate solids that break later patterns |

## Verify

- UNION: `V = V1 + V2 − V_overlap`, and the body count drops by one (or by the number of tools).
- SUBTRACTION: `V = V_target − V_overlap`, target survives.
- INTERSECTION: `V = V_overlap` only.

Two 40 mm cubes overlapping by 20 mm: union = 64 000 + 64 000 − 32 000 = **96 000 mm³**.

## Failure modes

| Symptom | Cause | Fix |
| --- | --- | --- |
| body count unchanged | the bodies did not overlap | move them, or check the ids |
| everything vanished | INTERSECTION with no overlap | use UNION or fix the placement |
| the cut took the wrong side | `targets` and `tool_ids` swapped | target is the survivor |
| later features fail | `keep_tools: true` left duplicates | delete the tool bodies (`delete-bodies.md`) |

## Related

- `../specs/boolean.md`
- `delete-bodies.md`
- `../app-hub-with-curved-blades.md`
