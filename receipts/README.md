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

## Tool receipts

`tools/<tool>.md` — one file per tool, `layer: tool`. Where `specs/` lists every parameter a feature
accepts, a tool receipt answers the three questions a model actually asks: **when do I reach for this**,
**what does it not do**, and **what number proves it worked**. Use cases are part of the file on
purpose: a tool without a "where this belongs in a real part" line gets misapplied.

The tool layer never repeats a parameter table — it links `specs/<tool>.md` and spends its lines on
the few parameters that change the outcome, the analytic check, and the silent failures.

## Layered index

Regenerate this index whenever a receipt is added — the tables below are built from each file's
`layer:` header and title, so they cannot drift from the files themselves.

**Layer 1 — reference detail**

| File | Scope | Holds |
| --- | --- | --- |
| `ref-3d-curves-and-planes.md` | generic | 3D curves, their length, and planes on them |
| `ref-api-rate-limits.md` | specific | API rate limits: the three counters and the headers that expose them |
| `ref-circle-encoding.md` | generic | Encode a sketch circle the way the UI does |
| `ref-feature-payload-skeletons.md` | generic | Payload skeletons for the features with no dedicated tool |
| `ref-hub-clearance.md` | specific | Blade clearance inside a hub of given thickness |
| `ref-loft-section-rules.md` | generic | What a multi-section loft accepts (measured rules) |
| `ref-native-feature-specs.md` | generic | Read a feature's parameters from the API instead of guessing |
| `ref-pin-a-sketch.md` | generic | Pin a sketch so a solve cannot move or mirror it |
| `ref-selection-queries.md` | generic | Select entities the way each feature expects (queries) |
| `ref-shape-encodings.md` | generic | One shape, several encodings — and which one survives a human edit |
| `ref-sketch-entity-payloads.md` | generic | Sketch entity payloads and how a loop closes |
| `ref-sketch-fillet-encoding.md` | specific | How a UI sketch fillet is encoded |
| `ref-sketch-tools.md` | generic | Sketch tools: what this server covers |

**Layer 2 — procedures**

| File | Scope | Holds |
| --- | --- | --- |
| `proc-add-feature-from-values.md` | generic | Add any native feature by plain parameter values |
| `proc-closed-profile.md` | generic | Produce a closed profile from curves |
| `proc-discover-entity-encoding.md` | generic | Derive the payload of an unknown sketch entity |
| `proc-loft-guides-and-conditions.md` | generic | Give a loft guides and end conditions |
| `proc-multi-section-loft.md` | generic | Loft a chain of sections into one body |
| `proc-radial-pattern.md` | generic | Repeat a body by rotation around an axis |
| `proc-split-bodies.md` | generic | Split bodies with a construction plane |
| `proc-sweep-twist-and-helix.md` | generic | Give a swept shape its twist, and build a helix path |

**Layer 3 — applications**

| File | Scope | Holds |
| --- | --- | --- |
| `app-casting-with-draft.md` | generic | Casting: draft the walls, then split for the mould |
| `app-emboss-with-wrap.md` | generic | Emboss or deboss with the native wrap |
| `app-enclosure-shell-and-fillet.md` | generic | Build an enclosure: shell, fillet, then split for the lid |
| `app-hub-with-curved-blades.md` | specific | Build a rotating part: flat mounting flange plus curved blades, one solid |
| `app-pipe-along-3d-curve.md` | generic | Pipe along the 3D curve where two surfaces meet |
| `app-ribbed-bracket.md` | generic | Ribbed bracket — with a working fallback for `rib` |
| `app-threaded-shaft.md` | generic | Turned shaft with a real thread |
| `proc-spring-from-helix.md` | generic | Build a spring from the native helix |

**Tools**

| File | Verified | Holds |
| --- | --- | --- |
| [`tools/boolean.md`](tools/boolean.md) | partly | boolean — combine bodies |
| [`tools/boundary-surface.md`](tools/boundary-surface.md) | partly | boundary surface — fit one surface to a four-sided boundary |
| [`tools/chamfer.md`](tools/chamfer.md) | yes | chamfer — bevel an edge |
| [`tools/delete-bodies.md`](tools/delete-bodies.md) | yes | delete bodies — remove construction solids |
| [`tools/draft.md`](tools/draft.md) | yes | draft — taper faces away from a neutral plane |
| [`tools/extrude.md`](tools/extrude.md) | yes | extrude — push a sketch region into a solid |
| [`tools/fill.md`](tools/fill.md) | yes | fill — close an opening with a surface patch |
| [`tools/fillet.md`](tools/fillet.md) | yes | fillet — round an edge or a corner |
| [`tools/helix.md`](tools/helix.md) | yes | helix — the curve a spring or a thread follows |
| [`tools/hole.md`](tools/hole.md) | no | hole — cut a hole with a sketched profile |
| [`tools/loft.md`](tools/loft.md) | yes | loft — build a solid through a series of profiles |
| [`tools/mirror.md`](tools/mirror.md) | no | mirror — reflect a body or a feature about a plane |
| [`tools/move-face.md`](tools/move-face.md) | yes | move face — offset, rotate or translate a face |
| [`tools/pattern.md`](tools/pattern.md) | partly | pattern — repeat a feature or a body |
| [`tools/revolve.md`](tools/revolve.md) | yes | revolve — spin a profile around an axis |
| [`tools/rib.md`](tools/rib.md) | no | rib — a thin wall standing on an existing body |
| [`tools/shell.md`](tools/shell.md) | yes | shell — hollow a body, optionally leaving a face open |
| [`tools/sketch-chamfer.md`](tools/sketch-chamfer.md) | no | sketch chamfer — a rectangle with cut corners |
| [`tools/sketch-polygon.md`](tools/sketch-polygon.md) | no | sketch polygon — a regular polygon as one closed profile |
| [`tools/sketch-slot.md`](tools/sketch-slot.md) | no | sketch slot — a straight slot as one closed profile |
| [`tools/split.md`](tools/split.md) | yes | split — cut a body with a plane or a surface |
| [`tools/sweep.md`](tools/sweep.md) | yes | sweep — drag a profile along a path |
| [`tools/thicken.md`](tools/thicken.md) | yes | thicken — turn a sketch region into a wall of a given thickness |
| [`tools/wrap.md`](tools/wrap.md) | no | wrap — project faces onto a curved surface |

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
