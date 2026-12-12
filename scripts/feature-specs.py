#!/usr/bin/env python3
"""Turn a Part Studio feature-spec dump into one markdown table per feature type.

Onshape's `featurespecs` response is a single blob (tens of megabytes) that already contains
everything a caller needs to build a payload: parameter ids, types, defaults, enum options and
visibility conditions. This script reduces it to `specs/<featureType>.md`, which is what an agent
should read before hand-writing a feature payload.

Usage:
    python3 scripts/feature-specs.py <featurespecs.json> [--out specs] [--only sweep,helix,...]

The input is either the raw API body or the file `onshape_get_feature_specs` writes when it spills
a large response to disk (`{"ok": true, "result": {...}, "saved_to": "..."}`).
"""
from __future__ import annotations

import argparse
import json
import pathlib
import sys

KIND = {
    "BTParameterSpecEnum-171": "enum",
    "BTParameterSpecBoolean-170": "bool",
    "BTParameterSpecQuantity-173": "quantity",
    "BTParameterSpecQuery-174": "query",
    "BTParameterSpecArray-198": "array",
    "BTParameterSpecString-172": "string",
    "BTParameterSpecExpression-184": "expression",
    "BTParameterSpecVariable-180": "variable",
}


def payload_of(specs: dict) -> list[dict]:
    """Find the feature list wherever the caller wrapped it."""
    node = specs
    while isinstance(node, dict):
        if "featureSpecs" in node:
            return node["featureSpecs"]
        inner = node.get("result", node.get("message"))
        if inner is None:
            break
        node = inner
    if isinstance(node, list):
        return node
    raise SystemExit("no featureSpecs array in the input")


def default_of(param: dict) -> str:
    value = param.get("defaultValue")
    if isinstance(value, dict):
        for key in ("value", "expression"):
            if key in value:
                return str(value[key])
        return ""
    if value is None:
        return ""
    return str(value)


def render(spec: dict) -> str:
    name = spec.get("featureType") or spec.get("name") or "?"
    lines = [f"# `{name}`", ""]
    description = (spec.get("featureName") or "").strip()
    if description:
        lines += [description, ""]
    lines += [
        "| parameterId | type | enumName | default | options | notes |",
        "| --- | --- | --- | --- | --- | --- |",
    ]
    for param in spec.get("parameters", []):
        kind = KIND.get(param.get("btType", ""), param.get("btType", "").replace("BTParameterSpec", ""))
        options = ", ".join(param.get("options") or [])
        notes = []
        if param.get("parameterName"):
            notes.append(param["parameterName"])
        if param.get("visibilityCondition"):
            notes.append("conditional")
        lines.append(
            f"| `{param.get('parameterId', '')}` | {kind} | `{param.get('enumName', '')}` | "
            f"{default_of(param)} | {options} | {'; '.join(notes)} |"
        )
    lines.append("")
    lines.append("Generated from the Part Studio `featurespecs` endpoint; regenerate with "
                 "`python3 scripts/feature-specs.py <dump.json>`.")
    return "\n".join(lines) + "\n"


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("dump")
    parser.add_argument("--out", default="specs")
    parser.add_argument("--only", default="")
    args = parser.parse_args()

    specs = payload_of(json.loads(pathlib.Path(args.dump).read_text()))
    wanted = {s.strip() for s in args.only.split(",") if s.strip()}
    out = pathlib.Path(args.out)
    out.mkdir(parents=True, exist_ok=True)

    written = []
    for spec in specs:
        feature = spec.get("featureType") or ""
        if not feature or (wanted and feature not in wanted):
            continue
        (out / f"{feature}.md").write_text(render(spec))
        written.append(feature)

    index = ["# Feature specs", "",
             "One file per native Part Studio feature, generated from the API. Read the file for a",
             "feature before writing its payload: it lists every `parameterId`, its type, default,",
             "enum options and whether it is conditional.", "",
             f"{len(written)} feature types in this dump:", ""]
    index += [f"- [`{f}.md`]({f}.md)" for f in sorted(written)]
    (out / "INDEX.md").write_text("\n".join(index) + "\n")
    print(f"wrote {len(written)} spec files to {out}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
