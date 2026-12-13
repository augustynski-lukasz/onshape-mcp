#!/usr/bin/env python3
"""Verify `onshape_chamfer` in its own document inside the Tests folder.

A 40 mm cube with one vertical edge chamfered 5 x 45 degrees loses a triangular prism
(5*5/2*40 = 500 mm3), so the volume must fall from 64 000 to 63 500 mm3.

    ONSHAPE_MCP_RUN=/home/hermes/mcp/onshape-rest/run.sh python3 scripts/test-chamfer.py
"""
from __future__ import annotations

import sys

from mcp_client import Mcp


def vertical_edge(details: dict) -> str:
    """The vertical edge at (+x, +y): a line whose start and end share x and y but differ in z."""
    for body in details["bodies"]:
        for edge in body.get("edges", []):
            geom = edge.get("geometry") or {}
            start, end = geom.get("startPoint"), geom.get("endPoint")
            if not start or not end:
                continue
            dx = abs(end["x"] - start["x"])
            dy = abs(end["y"] - start["y"])
            dz = abs(end["z"] - start["z"])
            if dx < 1e-6 and dy < 1e-6 and dz > 0.03:
                print(f"vertical edge {edge['id']} at ({start['x']*1000:.1f}, {start['y']*1000:.1f})")
                if start["x"] > 0 and start["y"] > 0:
                    return edge["id"]
    raise RuntimeError("no vertical edge at +x/+y")


def main() -> int:
    m = Mcp("test-chamfer")
    try:
        did, ws, elem = m.new_document(
            "Test chamfer",
            "onshape_chamfer verification — 40 mm cube, one vertical edge at 5 x 45 deg",
            "chamfer",
        )

        sketch = m.ok("onshape_sketch_rectangle", {
            "doc": did, "ws": ws, "elem": elem, "name": "box sketch",
            "plane": "Top", "corner1": [-20, -20], "corner2": [20, 20],
        }, pause=1.5)
        extrude = m.ok("onshape_extrude", {
            "doc": did, "ws": ws, "elem": elem, "name": "box",
            "sketch": sketch["featureId"], "depth": 40,
        }, pause=1.5)

        before = m.ok("onshape_measure", {"doc": did, "ws": ws, "elem": elem}, pause=0.8)["volume"]
        print(f"volume before: {before:.0f}")

        details = m.ok("onshape_get_body_details", {"doc": did, "ws": ws, "elem": elem}, pause=1.0)
        edge = vertical_edge(details)
        ch = m.ok("onshape_chamfer", {
            "doc": did, "ws": ws, "elem": elem, "name": "5x45",
            "edges": [edge], "width": 5,
        }, pause=1.5)
        print("chamfer feature:", ch.get("featureId"))

        after = m.ok("onshape_measure", {"doc": did, "ws": ws, "elem": elem}, pause=0.9)["volume"]
        print(f"volume after: {after:.0f} (expected 63500, delta {after - before:+.0f})")

        # an exact analytic answer: 500 mm3 of material must leave. A tolerance of 1% would have
        # passed the earlier run where the chamfer never ran at all (64000 vs 63500 is inside 1%).
        ok = bool(ch.get("featureId")) and abs(after - 63500) <= 1
        print("PASS" if ok else "FAIL")
        return 0 if ok else 1
    finally:
        m.close()


if __name__ == "__main__":
    sys.exit(main())
