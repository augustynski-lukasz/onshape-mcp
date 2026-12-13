#!/usr/bin/env python3
"""Verify `onshape_boundary_surface` on geometry that does not exist yet, in its own Tests document.

Two plates 40 x 30, one at z = 0..5mm and one at z = 40..45mm. Neither has a wall between them. The
boundary surface bridges the two facing edges of the plates (U profiles, body edges) with two vertical
sketch lines (V profiles), producing a wall 40 wide and 35 tall that no other feature created:
40 x 35 = 1 400 mm2.

    ONSHAPE_MCP_RUN=/home/hermes/mcp/onshape-rest/run.sh python3 scripts/test-boundary-bridge.py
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


def edge_at(m: Mcp, did: str, ws: str, elem: str, z: float, y: float) -> str:
    """The single edge on z = <z> and y = <y> running along x (metres)."""
    details = m.ok("onshape_get_body_details", {"doc": did, "ws": ws, "elem": elem}, pause=1.0)
    for body in details["bodies"]:
        for edge in body.get("edges", []):
            geom = edge.get("geometry") or {}
            a, b = geom.get("startPoint"), geom.get("endPoint")
            if not a or not b:
                continue
            if abs(a["z"] - z) > 1e-9 or abs(b["z"] - z) > 1e-9:
                continue
            if abs(a["y"] - y) > 1e-9 or abs(b["y"] - y) > 1e-9:
                continue
            if abs(b["x"] - a["x"]) > 0.03:
                return edge["id"]
    raise RuntimeError(f"no edge at z={z} y={y}")


def main() -> int:
    m = Mcp("test-boundary-bridge")
    try:
        did, ws, elem = m.new_document(
            "Test boundary bridge",
            "onshape_boundary_surface on new geometry — 40x35 wall bridging two plates 35 mm apart",
            "bridge",
        )

        lower = m.ok("onshape_sketch_rectangle", {
            "doc": did, "ws": ws, "elem": elem, "name": "lower plate", "plane": "Top",
            "corner1": [0, 0], "corner2": [40, 30],
        }, pause=1.5)
        m.ok("onshape_extrude", {
            "doc": did, "ws": ws, "elem": elem, "name": "lower plate",
            "sketch": lower["featureId"], "depth": 5,
        }, pause=1.5)

        plane = m.ok("onshape_offset_plane", {
            "doc": did, "ws": ws, "elem": elem, "name": "upper level",
            "base_plane": "Top", "offset": 40,
        }, pause=1.5)
        upper = m.ok("onshape_sketch_rectangle", {
            "doc": did, "ws": ws, "elem": elem, "name": "upper plate", "plane": "Top",
            "plane_feature": plane["featureId"], "corner1": [0, 0], "corner2": [40, 30],
        }, pause=1.5)
        m.ok("onshape_extrude", {
            "doc": did, "ws": ws, "elem": elem, "name": "upper plate",
            "sketch": upper["featureId"], "depth": 5,
        }, pause=1.5)

        # two vertical lines in free space: x = 0 and x = 40, from the lower plate's top to the upper
        # plate's bottom. They are sketch curves, not body edges — the plates do not have these edges.
        rails = m.ok("onshape_create_sketch", {
            "doc": did, "ws": ws, "elem": elem, "name": "rails", "plane": "Front",
            "entities": [
                {"type": "line", "start": [0, 5], "end": [0, 40]},
                {"type": "line", "start": [40, 5], "end": [40, 40]},
            ],
        }, pause=1.5)
        rail_ids = [f"{rails['featureId']}.e0", f"{rails['featureId']}.e1"]

        lower_edge = edge_at(m, did, ws, elem, 0.005, 0.0)
        upper_edge = edge_at(m, did, ws, elem, 0.040, 0.0)
        print("lower plate top edge:", lower_edge)
        print("upper plate bottom edge:", upper_edge)
        print("rail curves:", rail_ids)

        bs = m.call("onshape_boundary_surface", {
            "doc": did, "ws": ws, "elem": elem, "name": "bridging wall",
            "u_profiles": [{"ids": [lower_edge]}, {"ids": [upper_edge]}],
            "v_profiles": [{"ids": [rail_ids[0]]}, {"ids": [rail_ids[1]]}],
        }, pause=1.8)
        print("boundary surface:", str(bs)[:220])
        feature = (bs.get("result") or {}).get("featureId")
        if not feature:
            print("FAIL")
            return 1

        count, area = sheet_area(m, did, ws, elem, feature)
        print(f"sheet bodies: {count}, area {area:.1f} mm2 (expected 1 x 1400)")
        ok = count == 1 and abs(area - 1400) < 1
        print("PASS" if ok else "FAIL")
        return 0 if ok else 1
    finally:
        m.close()


if __name__ == "__main__":
    sys.exit(main())
