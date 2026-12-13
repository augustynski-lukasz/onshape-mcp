#!/usr/bin/env python3
"""Verify `onshape_fill` in its own document inside the Tests folder.

A 60 x 60 x 10 plate with a 20 x 20 hole through it; fill closes the top opening with a planar patch,
so the body count must go 1 -> 2 and the new surface must measure 400 mm2.

    ONSHAPE_MCP_RUN=/home/hermes/mcp/onshape-rest/run.sh python3 scripts/test-fill.py
"""
from __future__ import annotations

import sys

from mcp_client import Mcp


def hole_rim(details: dict) -> list[str]:
    """The four edges bounding the hole on the top face: both endpoints at z = 10 mm, inside the hole."""
    ids: list[str] = []
    for body in details["bodies"]:
        for edge in body.get("edges", []):
            geom = edge.get("geometry") or {}
            a, b = geom.get("startPoint"), geom.get("endPoint")
            if not a or not b:
                continue
            if abs(a["z"] - 0.010) > 1e-6 or abs(b["z"] - 0.010) > 1e-6:
                continue
            if max(abs(a["x"]), abs(a["y"]), abs(b["x"]), abs(b["y"])) > 0.0101:
                continue
            ids.append(edge["id"])
    return ids


def sheet_patch(m: Mcp, did: str, ws: str, elem: str, feature: str) -> tuple[int, float]:
    """Count the sheet bodies the fill feature made and sum their areas in mm2.

    bodydetails and massproperties only see solid bodies, so a surface patch is invisible to them —
    FeatureScript is the only place it shows up."""
    script = (
        'function(context is Context, queries) {'
        f' var sheets = evaluateQuery(context, qBodyType(qCreatedBy(makeId("{feature}"), EntityType.BODY), BodyType.SHEET));'
        ' var total = 0 * meter^2;'
        ' for (var b in sheets) { total = total + evArea(context, {"entities" : b}); }'
        ' return toString(size(sheets)) ~ "|" ~ toString(total / (millimeter^2)); }'
    )
    out = m.ok("onshape_eval_featurescript", {"doc": did, "ws": ws, "elem": elem, "script": script}, pause=1.0)
    text = str(out.get("value"))
    count, area = text.split("|")
    return int(count), float(area)


def main() -> int:
    m = Mcp("test-fill")
    try:
        did, ws, elem = m.new_document(
            "Test fill",
            "onshape_fill verification — 60x60x10 plate, 20x20 hole, flat G0 patch on the top rim",
            "fill",
        )

        plate = m.ok("onshape_sketch_rectangle", {
            "doc": did, "ws": ws, "elem": elem, "name": "plate outline",
            "plane": "Top", "corner1": [-30, -30], "corner2": [30, 30],
        }, pause=1.5)
        m.ok("onshape_extrude", {
            "doc": did, "ws": ws, "elem": elem, "name": "plate",
            "sketch": plate["featureId"], "depth": 10,
        }, pause=1.5)

        hole = m.ok("onshape_sketch_rectangle", {
            "doc": did, "ws": ws, "elem": elem, "name": "hole outline",
            "plane": "Top", "corner1": [-10, -10], "corner2": [10, 10],
        }, pause=1.5)
        m.ok("onshape_extrude", {
            "doc": did, "ws": ws, "elem": elem, "name": "cut hole",
            "sketch": hole["featureId"], "depth": 10, "op": "REMOVE",
        }, pause=1.5)

        before = m.ok("onshape_measure", {"doc": did, "ws": ws, "elem": elem}, pause=0.8)
        print(f"solid bodies before: {before['bodies']}, volume {before['volume']:.0f} (expect 32000)")

        details = m.ok("onshape_get_body_details", {"doc": did, "ws": ws, "elem": elem}, pause=1.0)
        rim = hole_rim(details)
        print("hole rim edges:", rim)
        if len(rim) != 4:
            raise RuntimeError(f"expected four rim edges, got {len(rim)}")

        fill = m.ok("onshape_fill", {
            "doc": did, "ws": ws, "elem": elem, "name": "patch",
            "edges": [{"ids": rim, "continuity": "G0"}],
        }, pause=1.8)
        print("fill feature:", fill.get("featureId"))

        after = m.ok("onshape_measure", {"doc": did, "ws": ws, "elem": elem}, pause=0.9)
        count, area = sheet_patch(m, did, ws, elem, fill["featureId"])
        print(f"solid bodies after: {after['bodies']}, volume {after['volume']:.0f}")
        print(f"sheet bodies from the fill: {count}, total area {area:.1f} mm2 (expect 1 x 400)")

        ok = bool(fill.get("featureId")) and after["bodies"] == before["bodies"] and count == 1 and abs(area - 400) < 1
        print("PASS" if ok else "FAIL")
        return 0 if ok else 1
    finally:
        m.close()


if __name__ == "__main__":
    sys.exit(main())
