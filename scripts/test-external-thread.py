#!/usr/bin/env python3
"""Verify `externalThread` (native feature, via onshape_add_spec_feature) in its own Tests document.

A 1/4-20 UNC thread is the feature's own default branch of standard, so no metric lookup names have to
be guessed: cylinder Ø6.35 mm (1/4"), 20 tpi (pitch 1.27 mm), 10 mm of thread.

Criterion — a thread removes material, and the removed amount is predictable. For a triangular thread
the remaining volume is close to the cylinder at the PITCH diameter:

    d2 = d - 0.6495 * p = 6.35 - 0.6495 * 1.27 = 5.525 mm
    V_thread ~ pi * (d2/2)^2 * L = 239.7 mm3      against V_plain = pi * (d/2)^2 * L = 316.7 mm3

So PASS requires: volume strictly below the plain cylinder and within 5 % of the pitch-diameter volume;
a no-op or an unmachined cylinder fails.

The features bucket was rate-limited when this was written (`retry-after` ~79 000 s), so the run is
pending — the criterion, not the tool, is what this file fixes first.
"""
from __future__ import annotations

import math
import sys

from mcp_client import Mcp

DIAMETER = 6.35  # 1/4 inch, the default ANSI branch of standard
PITCH = 25.4 / 20  # 20 tpi
LENGTH = 10.0


def main() -> int:
    m = Mcp("test-external-thread")
    try:
        did, ws, elem = m.new_document(
            "Test external thread",
            "externalThread verification — 1/4-20 UNC on a Ø6.35 x 10 mm cylinder",
            "thread",
        )

        sketch = m.ok("onshape_sketch_circle", {
            "doc": did, "ws": ws, "elem": elem, "name": "rod", "plane": "Top",
            "center": [0, 0], "radius": DIAMETER / 2,
        }, pause=1.5)
        extrude = m.ok("onshape_extrude", {
            "doc": did, "ws": ws, "elem": elem, "name": "rod",
            "sketch": sketch["featureId"], "depth": LENGTH,
        }, pause=1.5)

        before = m.ok("onshape_measure", {"doc": did, "ws": ws, "elem": elem}, pause=0.8)["volume"]
        print(f"plain cylinder volume: {before:.1f} mm3")

        # the feature takes the cylinder's circular EDGES, not its face
        details = m.ok("onshape_get_body_details", {"doc": did, "ws": ws, "elem": elem}, pause=1.0)
        edges = []
        for body in details["bodies"]:
            for edge in body.get("edges", []):
                curve = edge.get("curve") or {}
                if "Circle" in str(curve.get("btType", "")) or curve.get("type") == "CIRCLE":
                    edges.append(edge["id"])
        print("circular edges:", edges)
        if not edges:
            raise RuntimeError("no circular edges on the cylinder")

        out = m.ok("onshape_add_spec_feature", {
            "doc": did, "ws": ws, "elem": elem, "feature_type": "externalThread", "name": "1/4-20",
            "values": {
                "entities": edges,
                "depthType": "Blind",
                "threadDepth": LENGTH,
                "addChamfer": False,
                "addUndercut": False,
            },
        }, pause=2.0)
        print("feature:", out.get("featureId"))

        after = m.ok("onshape_measure", {"doc": did, "ws": ws, "elem": elem}, pause=0.9)["volume"]
        d2 = DIAMETER - 0.6495 * PITCH
        expected = math.pi * (d2 / 2) ** 2 * LENGTH
        print(f"threaded volume: {after:.1f} mm3, pitch-diameter expectation {expected:.1f} mm3")
        print(f"removed: {before - after:.1f} mm3 ({100 * (before - after) / before:.1f} %)")

        ok = bool(out.get("featureId")) and after < before * 0.97 and abs(after - expected) < 0.05 * expected
        print("PASS" if ok else "FAIL")
        return 0 if ok else 1
    finally:
        m.close()


if __name__ == "__main__":
    sys.exit(main())
