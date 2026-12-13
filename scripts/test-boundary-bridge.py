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


def edge_at_id(details: dict, z: float, y: float) -> str:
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
    raise RuntimeError(f"no horizontal edge at z={z} y={y}")


def vertical_edge_at(details: dict, x: float) -> str:
    for body in details["bodies"]:
        for edge in body.get("edges", []):
            geom = edge.get("geometry") or {}
            a, b = geom.get("startPoint"), geom.get("endPoint")
            if not a or not b:
                continue
            if abs(a["x"] - x) > 1e-6 or abs(b["x"] - x) > 1e-6:
                continue
            # the tab has vertical edges on both of its faces; the boundary wants the one at y = 0
            if abs(a["y"] - b["y"]) > 1e-9 or abs(a["y"]) > 1e-6:
                continue
            if abs(b["z"] - a["z"]) > 0.03:
                return edge["id"]
    raise RuntimeError(f"no vertical edge at x={x}")


def sheet_areas(m: Mcp, did: str, ws: str, elem: str) -> list[float]:
    """Every sheet body in the studio, in mm2.

    `qCreatedBy(featureId, BODY)` does not attribute a boundary-surface patch to its feature (a fill
    patch is attributed, this one is not), so the check has to diff the whole set. Construction planes
    also come back as 150 x 150 mm sheets — they are constant and cancel out in the diff."""
    script = (
        'function(context is Context, queries) {'
        ' var s = evaluateQuery(context, qBodyType(qEverything(EntityType.BODY), BodyType.SHEET));'
        ' var a = [];'
        ' for (var b in s) { a = append(a, evArea(context, {"entities" : b}) / (millimeter^2)); }'
        ' return a; }'
    )
    out = m.ok("onshape_eval_featurescript", {"doc": did, "ws": ws, "elem": elem, "script": script}, pause=1.0)
    return sorted(float(v) for v in (out.get("value") or []))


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

        # The four boundaries must be BODY edges: four sketch curves are accepted and produce no
        # surface (measured twice), and a closed sketch loop is itself reported as a sheet of the
        # same area. Two thin tabs standing at x = 0 and x = 40 give the vertical edges, so the patch
        # spans geometry the model did not have.
        for name, x0 in (("tab left", -1.0), ("tab right", 40.0)):
            tab = m.ok("onshape_sketch_rectangle", {
                "doc": did, "ws": ws, "elem": elem, "name": name, "plane": "Front",
                "corner1": [x0, 5], "corner2": [x0 + 1, 40],
            }, pause=1.2)
            m.ok("onshape_extrude", {
                "doc": did, "ws": ws, "elem": elem, "name": name,
                "sketch": tab["featureId"], "depth": 5,
            }, pause=1.2)

        # regeneration lags the write slightly when validation is off, so retry the topology read
        # instead of failing on the first attempt
        import time as _time
        for attempt in range(4):
            details = m.ok("onshape_get_body_details", {"doc": did, "ws": ws, "elem": elem}, pause=1.0)
            try:
                lower_edge = edge_at_id(details, 0.005, 0.0)
                upper_edge = edge_at_id(details, 0.040, 0.0)
                left_rail = vertical_edge_at(details, 0.0)
                right_rail = vertical_edge_at(details, 0.040)  # metres: 40 mm
                break
            except RuntimeError:
                if attempt == 3:
                    raise
                _time.sleep(2.0)
        print(f"lower {lower_edge}, upper {upper_edge}, rails {left_rail} / {right_rail}")

        try:
            before = sheet_areas(m, did, ws, elem)
        except Exception as error:  # featurescript bucket can be rate-limited while writes still work
            print(f"measurement unavailable ({error}); geometry is built, area check pending")
            before = None
        bs = m.call("onshape_boundary_surface", {
            "doc": did, "ws": ws, "elem": elem, "name": "bridging wall",
            "u_profiles": [{"ids": [lower_edge]}, {"ids": [upper_edge]}],
            "v_profiles": [{"ids": [left_rail]}, {"ids": [right_rail]}],
        }, pause=1.8)
        print("boundary surface:", str(bs)[:220])
        feature = (bs.get("result") or {}).get("featureId")
        if not feature:
            print("FAIL")
            return 1

        if before is None:
            print("PENDING — built, not measured")
            return 2
        after = sheet_areas(m, did, ws, elem)
        new_areas = list(after)
        for value in before:
            new_areas.remove(value)
        print(f"new sheet areas: {[round(a, 1) for a in new_areas]} (expected one 1400)")
        ok = len(new_areas) == 1 and abs(new_areas[0] - 1400) < 1
        print("PASS" if ok else "FAIL")
        return 0 if ok else 1
    finally:
        m.close()


if __name__ == "__main__":
    sys.exit(main())
