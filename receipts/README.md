# Receipts

Executable procedures for an agent driving this server. **Detail first, generality above it.**

A receipt states which tool to call, with which arguments, in what order, and how to prove the
result. Nothing here explains Onshape for its own sake.

## Snapshots, not diaries

A receipt describes the world **as it is now**: no "correction" blocks, no "previously this failed"
paragraphs. When a run changes what a receipt says, rewrite the receipt and record the change in
[`../docs/verification-log.md`](../docs/verification-log.md). A file that grows a new section every
afternoon stops being readable, which defeats the point of having it.

## Layers

Read upward, never downward: a general receipt never repeats what a more specific one says — it
links to it.

| Layer | Prefix | Contains | May depend on |
| --- | --- | --- | --- |
| 1 | `ref-` | one fact or one measured rule: a payload table, a formula, a decision table | nothing |
| 2 | `proc-` | one operation: a call sequence plus its verification | `ref-` only |
| 3 | `app-` | a whole part or a whole task, end to end | `proc-` and `ref-` |

Every file declares `layer:`, `applies_to:` (generic / specific), `tools:`, `requires:` and
`depends_on:` in its header. A `depends_on` entry is a hard prerequisite, not a suggestion.

## Layered index

**Layer 1 — reference detail**

| File | Scope | Holds |
| --- | --- | --- |
| `ref-shape-encodings.md` | generic | one shape in several encodings: edge count, loft fit, and how well each survives a human edit |
| `ref-sketch-entity-payloads.md` | generic | every sketch entity type, its fields, its `btType`, and how a loop is closed |
| `ref-feature-payload-skeletons.md` (tools) | generic | `onshape_split` verified; `onshape_rib`, `onshape_wrap`, `onshape_fill`, `onshape_boundary_surface` built from skeletons, unverified |
| `ref-3d-curves-and-planes.md` | generic | make a 3D curve, measure it, put a plane on it — sweep along it still open |
| `app-pipe-along-3d-curve.md` | app | pipe that follows the intersection of two surfaces; the profile must be placed in sketch coordinates |
| `app-emboss-with-wrap.md` | app | wrap a flat pattern onto a curved face (ADD/REMOVE); tool built, run still a no-op |
| `app-ribbed-bracket.md` | app | ribbed bracket with a fallback that avoids the broken `rib` feature |
| `app-threaded-shaft.md` | app | turned shaft with the native `externalThread`, including its standard-branch trap |
| `app-casting-with-draft.md` | app | draft the walls about a neutral plane, then split for the mould |
| `app-enclosure-shell-and-fillet.md` | app | hollow box: extrude → shell with an open face → outer fillets, volumes checked against the analytic cavity |
| `proc-spring-from-helix.md` | app | spring: helix as a feature path, profile plane normal to the tangent, carrier body removed |
| `proc-split-bodies.md` | generic | split a body along a construction plane; targets by body id, tool by feature id |
| `proc-add-feature-from-values.md` | generic | add any native feature from plain `{parameterId: value}` using the live spec |
| `proc-loft-guides-and-conditions.md` | generic | guide curves and tangent/normal end conditions on a loft, with the exact guide-item payload |
| `proc-sweep-twist-and-helix.md` | generic | rotating a profile along a path, and the native helix as a sweep path |
| `ref-feature-payload-skeletons.md` | generic | payload skeletons for rib, splitPart, wrap, fill, boundarySurface, thicken read from working public documents |
| `ref-selection-queries.md` | generic | why a feature reports OK and changes nothing: the three query encodings and how to read the stored query back |
| `ref-native-feature-specs.md` | generic | read a feature's parameters from the API instead of guessing (`specs/`, `onshape_describe_feature`) |
| `ref-circle-encoding.md` | generic | how a UI circle is stored (one entity, implicit centre), centre vs three-point input, diameter vs radius |
| `ref-pin-a-sketch.md` | generic | keep a sketch from moving or mirroring on later edits: origin anchor, or signed distances from the origin |
| `ref-sketch-fillet-encoding.md` | specific | the stored form of a UI Sketch fillet: visualSharp point, trimmed lines, tangent + radius relations |
| `ref-loft-section-rules.md` | generic | the measured rules for what a multi-section loft accepts |
| `ref-hub-clearance.md` | specific | the z-extent formula that keeps a blade inside a hub of given thickness |
| `ref-api-rate-limits.md` | specific | the three counters, the headers, and the `curl` that reads them |

**Layer 2 — procedures**

| File | Scope | Depends on |
| --- | --- | --- |
| `proc-closed-profile.md` | generic | `ref-sketch-entity-payloads` |
| `proc-multi-section-loft.md` | generic | `ref-loft-section-rules`, `proc-closed-profile` |
| `proc-radial-pattern.md` | generic | — |
| `proc-discover-entity-encoding.md` | generic | `ref-api-rate-limits` |

**Layer 3 — applications**

| File | Scope | Depends on |
| --- | --- | --- |
| `app-hub-with-curved-blades.md` | specific | `ref-hub-clearance`, `proc-closed-profile`, `proc-multi-section-loft`, `proc-radial-pattern` |

## Rules for a receipt

1. **Executable.** Each step names an `onshape_*` tool and the arguments it needs.
2. **Verifiable.** It ends in predicates (`measure.bodies == 1`, bbox, volume) and a reference run.
   `isError: null` is not evidence of anything.
3. **Failure-aware.** Symptom → cause → fix for the failures that actually occur here; most mistakes
   return no error at all and simply produce `bodies: 0`.
4. **Single layer.** If a section starts explaining another layer, move it down and link.
5. **Editability counts.** Choose an encoding that a human can still change in the UI — dimensions and
   relations before baked coordinates (`ref-shape-encodings.md`). A build that only the generator can
   modify is a failed build.
6. **English, imperative.** Tool and parameter names verbatim.

`_TEMPLATE.md` carries the required skeleton.
