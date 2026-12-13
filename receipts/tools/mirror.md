# mirror — reflect a body or a feature about a plane

layer: tool
applies_to: generic
spec: ../specs/mirror.md
verified: no — mirroring a body that crosses the mirror plane fails; use a circular pattern instead
tools: onshape_mirror
requires: the entity to mirror and a plane

## When to use / not use

- Use when: the part is symmetric and the mirrored half does not touch the plane.
- Use cases:
  - Left and right brackets from one body, clear of the plane
  - Fins on both sides of a central web
  - Symmetric cutouts on a plate
  - Bolt pattern mirrored about a centre line
  - A pair of lugs
- Do not use when: the body **crosses** the mirror plane — the reflection overlaps itself and the
  feature fails; a circular `pattern` of type PART with count 2 achieves the same result.

## Minimal call

```json
{"doc": "<did>", "ws": "<ws>", "elem": "<eid>", "name": "mirror",
 "entities": "query = qCreatedBy(makeId(\"<featureId>\"), EntityType.BODY);",
 "type": "PART", "plane_ids": ["<planeFeatureOrPlaneId>"]}
```

## What matters

| Parameter | Typical | Effect | Wrong value |
| --- | --- | --- | --- |
| `type` | PART | PART mirrors bodies, FACE mirrors faces, FEATURE mirrors the feature | FEATURE on a body that touches the plane duplicates geometry |
| `plane_ids` | a construction plane id | the mirror plane | a face id is not a plane |
| `entities` | a query | what gets mirrored | a query matching the original only mirrors nothing new |

## Verify

Volume doubles (`V_total = 2 · V`), body count goes 1 → 2 for PART, and the bbox grows across the
plane. If the volume does not double, the mirrored copy landed on top of the original.

## Failure modes

| Symptom | Cause | Fix |
| --- | --- | --- |
| regenerates in ERROR | the body crosses the plane | use `onshape_circular_pattern` with `type: PART`, count 2, 180° |
| body count unchanged | the mirror plane coincides with a face | offset the plane |
| two overlapping copies | FEATURE type on a body touching the plane | PART type |

## Related

- `../specs/mirror.md`
- `pattern.md`
