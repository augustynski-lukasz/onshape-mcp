# Turned shaft with a real thread

layer: app
applies_to: generic
tools: onshape_sketch_rectangle, onshape_revolve, onshape_chamfer, onshape_add_spec_feature, onshape_measure, onshape_get_body_details
requires: nothing beyond a Part Studio
depends_on: ref-feature-payload-skeletons

## Status

Procedure only — **not measured**. The thread is the native `externalThread` feature, whose parameter
ids come from `specs/externalThread.md`; nothing here has been run through the server yet.

## When to use / not to use

- Use when: a shaft, spacer or bolt-like part with a real (modelled) thread is needed.
- Do not use when: a cosmetic thread is enough — model the plain cylinder and note the thread in
  documentation; a modelled thread multiplies the face count.

## Procedure

1. Draw the **half profile** of the shaft against the axis (a polyline of the shoulder radii), as a
   closed region on a plane containing the axis.
2. `onshape_revolve` that region 360° about the axis (`entities` = the region, axis from the same
   sketch or a construction line).
3. `onshape_chamfer` the thread entry (1 × 45°) before threading — the standard `addChamfer` inside
   `externalThread` is an alternative, but doing it explicitly keeps the chamfer visible in the tree.
4. `onshape_get_body_details` → the **cylindrical edges** the thread will run on.
5. `onshape_add_spec_feature`:
   ```json
   {"feature_type": "externalThread", "name": "M12",
    "values": {"entities": ["<cylindricalEdgeId>"],
               "depthType": "Blind", "threadDepth": 20,
               "addChamfer": true, "chamferWidth": 1, "chamferAngle": 30,
               "splitFace": true}}
   ```
   `branchOfStandard` selects the standard (`{'standard': 'ANSI', 'size': '1/4', 'pitch': '20 tpi'}` is
   the spec default); without a matching standard entry the thread silently keeps the default.
6. `onshape_measure` — the volume must **drop** slightly (the thread cuts material) against the
   plain shaft.

## Parameters

| Name | Typical | Effect | Failure if wrong |
| --- | --- | --- | --- |
| `entities` | one cylindrical edge | which cylinder gets threaded | a circular edge instead of a cylindrical one fails |
| `branchOfStandard` | e.g. `M12 × 1.75` | thread size and pitch | a wrong/absent entry falls back to the ANSI 1/4-20 default |
| `depthType` | `Blind` / `UpToNext` | thread length semantics | `Blind` needs `threadDepth` |
| `threadDepth` | 20 mm | how far the thread runs | longer than the shaft leaves an open thread |
| `addChamfer` + `chamferWidth` + `chamferAngle` | true / 1 mm / 30° | entry chamfer | too large cuts into the first turn |
| `addUndercut` | false | relief at the thread end | undercut larger than the shoulder removes the shoulder |
| `splitFace` | true | splits the face at the thread start | cosmetic only |

## Verify

1. `onshape_measure` → volume **lower** than the plain revolved shaft by roughly the thread's cut
   volume; unchanged volume means the thread did not apply.
2. `onshape_get_body_details` → the face count jumps (a modelled thread adds many faces); if it did
   not, the feature was a no-op.
3. Bbox unchanged (a thread does not grow the part).

## Failure modes

| Symptom | Cause | Fix |
| --- | --- | --- |
| volume unchanged | `entities` pointed at the wrong edge, or the standard branch did not match | read the stored feature back; check `branchOfStandard` |
| thread ERROR | `threadDepth` longer than the cylinder | shorten it or use `UpToNext` |
| shaft collapses | undercut larger than the shoulder | reduce `undercutLength` |
| giant face count and slow rebuild | modelled thread on a long shaft | thread only the last few turns, or use a cosmetic note |

## Reference run

None yet. The primitives are verified separately: `revolve` and `chamfer` through their own tools,
`add_spec_feature` on `moveFace` (125 664 → 138 230 mm³ in `proc-add-feature-from-values.md`).
