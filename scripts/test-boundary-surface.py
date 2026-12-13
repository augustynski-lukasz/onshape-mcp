#!/usr/bin/env python3
"""Verify `onshape_boundary_surface` in its own document inside the Tests folder.

A 40 x 30 x 10 plate; the four edges of one 40 x 10 side face become the U and V profiles, so the patch
must be exactly 400 mm2. U takes the two horizontal edges, V the two vertical ones — profiles that do
not cross make the feature regenerate in ERROR.

    ONSHAPE_MCP_RUN=/home/hermes/mcp/onshape-rest/run.sh python3 scripts/test-boundary-surface.py
"""
from __future__ import annotations

import sys

from mcp_client import Mcp


def sheet_area(m: Mcp, did: str, ws: str, elem: str, feature: str) -> tuple[int, float]:
    script = (
        'function(context is Context, queries) {'
        f' var sheets = evaluateQuery(context, qBodyType(qCreatedBy(makeId("{feature}"), EntityType.BODY), BodyType.SHEET));'
        ' var total = 0 * meter^2;'
        ' for (var b in sheets) { total = total + evArea(context, {"entities" : b}); }'
        ' return toString(size(sheets)) ~ "|" ~ toString(total / (millimeter^2)); }'
    )
    out = m.ok("onshape_eval_featurescript", {"doc": did, "ws": ws, "elem": elem, "script": script}, pause=1.0)
    count, area = str(out.get("value")).split("|")
    return int(count), float(area)


def side_edges(details: dict) -> tuple[list[str], list[str]]:
    """(horizontal, vertical) edges of the y = 0 face: 40 mm along x, or 10 mm along z."""
    horizontal: list[str] = []
    vertical: list[str] = []
    for body in details["bodies"]:
        for edge in body.get("edges", []):
            geom = edge.get("geometry") or {}
            a, b = geom.get("startPoint"), geom.get("endPoint")
            if not a or not b or abs(a["y"]) > 1e-9 or abs(b["y"]) > 1e-9:
                continue
            dx, dz = abs(b["x"] - a["x"]), abs(b["z"] - a["z"])
            if dx > 0.03 and dz < 1e-9:
                horizontal.append(edge["id"])
            elif dz > 0.005 and dx < 1e-9:
                vertical.append(edge["id"])
    return horizontal, vertical


def main() -> int:
    m = Mcp("test-boundary")
    try:
        did, ws, elem = m.new_document(
            "Test boundary surface",
            "onshape_boundary_surface verification — four edges of a 40x10 side face",
            "boundary",
        )

        sketch = m.ok("onshape_sketch_rectangle", {
            "doc": did, "ws": ws, "elem": elem, "name": "plate outline",
            "plane": "Top", "corner1": [0, 0], "corner2": [40, 30],
        }, pause=1.5)
        m.ok("onshape_extrude", {
            "doc": did, "ws": ws, "elem": elem, "name": "plate",
            "sketch": sketch["featureId"], "depth": 10,
        }, pause=1.5)

        details = m.ok("onshape_get_body_details", {"doc": did, "ws": ws, "elem": elem}, pause=1.0)
        horizontal, vertical = side_edges(details)
        print("U candidates (horizontal):", horizontal)
        print("V candidates (vertical):", vertical)
        if len(horizontal) != 2 or len(vertical) != 2:
            raise RuntimeError(f"expected two horizontal and two vertical edges, got {horizontal} / {vertical}")

        bs = m.ok("onshape_boundary_surface", {
            "doc": did, "ws": ws, "elem": elem, "name": "side patch",
            "u_profiles": [{"ids": [horizontal[0]]}, {"ids": [horizontal[1]]}],
            "v_profiles": [{"ids": [vertical[0]]}, {"ids": [vertical[1]]}],
        }, pause=1.8)
        print("boundary surface feature:", bs.get("featureId"))

        count, area = sheet_area(m, did, ws, elem, bs["featureId"])
        print(f"sheet bodies: {count}, area {area:.1f} mm2 (expected 1 x 400)")
        ok = count == 1 and abs(area - 400) < 1
        print("PASS" if ok else "FAIL")
        return 0 if ok else 1
    finally:
        m.close()


if __name__ == "__main__":
    sys.exit(main())
