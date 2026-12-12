# <imperative outcome — what exists when this is done>

applies_to: generic | specific: <the narrow problem this solves>
tools: onshape_a, onshape_b
requires: <ids or state the caller must already have>

## When to use / not use

- Use when: <observable trigger conditions>
- Do not use when: <the case that looks similar but needs another receipt — link it>

## Procedure

1. `onshape_tool` — arguments:
   ```json
   {"doc": "<did>", "ws": "<ws>", "elem": "<eid>", "param": "value"}
   ```
   Expect: `<observable result>`.
2. …

## Parameters

| Name | Typical | Effect on result | Failure if wrong |
| --- | --- | --- | --- |
|  |  |  |  |

## Verify

`onshape_measure` on the element; success means `result.bodies == 1` and a bbox matching
`<expected>`. Anything else is a failure even when `isError` is null.

## Failure modes

| Symptom | Cause | Fix |
| --- | --- | --- |
|  |  |  |

## Reference run

`<script or call sequence>`: bodies=<n>, bbox=<x × y × z> mm, volume=<v> mm³.
