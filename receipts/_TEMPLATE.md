# <imperative outcome>

layer: ref | proc | app
applies_to: generic | specific: <the narrow problem>
tools: onshape_a, onshape_b
requires: <ids or state the caller must already have>
depends_on: <more specific receipts, if any>

## When to use / not use

- Use when: <observable trigger>
- Do not use when: <needs a different receipt — link it>

## Procedure

1. `onshape_tool` — arguments:
   ```json
   {"doc": "<did>", "ws": "<ws>", "elem": "<eid>", "param": "value"}
   ```
   Expect: `<observable result>`.
2. …

## Parameters

| Name | Typical | Effect | Failure if wrong |
| --- | --- | --- | --- |

## Verify

Predicate list, evaluated in order: `<call>` → `<field> == <value>`. Anything else is a failure even
when `isError` is null.

## Failure modes

| Symptom | Cause | Fix |
| --- | --- | --- |

## Reference run

`<script or call order>`: bodies=<n>, bbox=<x × y × z> mm, volume=<v> mm³.
