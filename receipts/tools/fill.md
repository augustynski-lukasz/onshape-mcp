# fill — close an opening with a surface patch

layer: tool
applies_to: generic
spec: ../specs/fill.md
verified: yes — 20 × 20 hole in a plate → one sheet body of 400 mm² (`../../docs/tests/fill.md`)
tools: onshape_fill
requires: a closed loop of edges around the opening

## When to use / not use

- Use when: there is a hole and the solution is a *surface*, because the shape has to be smooth,
  tangent, or because you only need to seal before the next operation.
- Use cases:
  - Close the open end of a shelled housing before exporting a watertight STL
  - Patch a hole left by a cut in a casting so it can be shelled or offset
  - Repair an imported surface with a missing face
  - Cap a pipe cut at an angle, then thicken or knit
  - Blend an opening with G1/G2 continuity into the surrounding faces instead of a flat lid
- Do not use when: the hole has a simple flat lid (extrude a region), or the body must stay solid —
  fill makes a sheet body, invisible to `onshape_measure` and `onshape_get_body_details`.

## Minimal call

```json
{"doc": "<did>", "ws": "<ws>", "elem": "<eid>", "name": "patch",
 "edges": [{"ids": ["JLZ", "JLV", "JLR", "JLd"], "continuity": "G0"}]}
```

One group per side of the boundary; several groups close complex openings.

## What matters

| Parameter | Typical | Effect | Wrong value |
| --- | --- | --- | --- |
| `edges[].ids` | the rim loop | the boundary | a gap in the loop gives a degenerate patch |
| `edges[].continuity` | G0 | G1/G2 match the neighbours' tangents | G2 on a faceted neighbour throws the patch off |
| `merge` | false | true merges the patch into the solid it touches | leaving it false gives a separate sheet body |
| `guides` | — | extra curves that steer the patch | a guide that does not reach both sides distorts it |

## Fill or boundary surface?

Both make a surface patch; the difference is how many sides the boundary has and how much control the
surface needs (Onshape help, *Fill* and *Boundary Surface*):

| | `fill` | `boundary surface` |
| --- | --- | --- |
| boundary | **any number of segments**, but one fully closed chain | exactly **four sides**: 2 U + 2 V profiles |
| continuity | per edge: position / tangency / curvature, with adjacent faces | per profile: none, normal to profile, tangent to profile, match tangent, match curvature, normal/tangent direction |
| shaping | guides — curves or vertices, precise or sampled | magnitude per profile; more control by construction |
| quality | quicker, good for patching irregular holes | smoother, higher-quality surface — the tool for a fairing |
| typical use | repair an import, close a many-sided gap, enclose a surface model into a solid | blend or transition where four curves bound the patch and smoothness matters |

Rule of thumb: **four-sided and smooth → boundary surface; anything else → fill.**

## Verify

Count **sheet** bodies, not solids:

```
qBodyType(qCreatedBy(makeId("<fillFeatureId>"), EntityType.BODY), BodyType.SHEET)  +  evArea
```

For the 20 × 20 hole: **1 sheet body, 400 mm²**. `onshape_measure` and `bodydetails` will report
"nothing changed" — they only see solids, so they cannot be the check.

## Failure modes

| Symptom | Cause | Fix |
| --- | --- | --- |
| `does not match its feature spec` | an item sent without `adjacentFaces`, or a partial parameter list | fill items carry `continuity`, `adjacentFaces`, `entities`; the feature needs all eleven parameters |
| `ok`, nothing visible in `measure` | the patch is a sheet body | check with FeatureScript, not `measure` |
| patch twisted | the rim edges are not a single loop, or G1/G2 against skew faces | use G0 first, then raise continuity per side |
| patch missing in the export | sheet bodies are not exported as solids | `merge: true`, or thicken the patch |

## Related

- `../specs/fill.md`
- `../ref-feature-payload-skeletons.md` — the full parameter list and the item shape
- `../../docs/tests/fill.md` — the measured run
