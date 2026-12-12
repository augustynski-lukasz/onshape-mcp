# Receipts

Executable procedures for an agent driving this server. A receipt tells you **which tool to call,
with which arguments, in what order, and how to prove it worked**. It is not an explanation of how
Onshape works and not a tutorial.

## Contract

A receipt is valid only if all of these hold:

1. **Executable.** Every step names a tool of this server (`onshape_*`) and the arguments it needs.
   No "then create a loft" — the call and its argument shape are written out.
2. **Verifiable.** It ends with predicates you can evaluate (`measure.bodies == 1`, bbox, volume)
   and a reference run to compare against. A receipt with no numbers is a hypothesis.
3. **Failure-aware.** It lists symptom → cause → fix triples you will actually hit. Silent failures
   are the norm here: most mistakes return `isError: null` and `bodies: 0`.
4. **Generic or explicitly specific.** If the procedure applies to a class of parts it must not
   mention a particular model; if it solves one narrow problem, that is stated in `applies_to`.
5. **English, imperative.** Tool names, parameter names and identifiers verbatim.

## Anatomy

```
# <imperative outcome>

applies_to: generic | specific: <the narrow problem>
tools: onshape_a, onshape_b
requires: <preconditions, e.g. an existing Part Studio id>

## When to use / not use
## Procedure        numbered calls with argument shapes
## Parameters      name | typical value | effect | failure if wrong
## Verify          calls + predicates for success
## Failure modes   symptom | cause | fix
## Reference run   baseline numbers from a real build
```

`_TEMPLATE.md` is the copy source.

## Index

| File | Scope | Solves |
| --- | --- | --- |
| `sketch-closed-profile.md` | generic | a closed profile built from curves that survives extrude and loft |
| `loft-multi-section.md` | generic | chaining 3+ sections without a silent empty result |
| `pattern-a-body-about-an-axis.md` | generic | N instances by rotation instead of mirror + rebuild |
| `learn-an-entity-encoding.md` | generic | deriving the payload of an unknown sketch entity |
| `hub-with-planar-faces.md` | specific | a rotating part with a flat mounting flange and curved blades |
| `diagnose-rate-limit-429.md` | specific | `429 Too many requests` on `/features` |

## Writing a new one

- Start from the working script in `~/bin/`; strip it to the calls that carry the result.
- Record the failure you actually hit, in the words the API returned.
- Prefer one hard predicate over three soft observations.
- If the procedure needs a number you had to derive (a clearance, a z-extent), put the formula in
  `Parameters`, not in prose.
