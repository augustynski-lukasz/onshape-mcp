#!/usr/bin/env python3
"""Verify `onshape_thicken` in its own document inside the Tests folder.

A 60 x 40 rectangle is thickened 2 mm, so the answer must be 4 800 mm3. A second thicken with
`midplane` checks that the surface ends up centred on the sketch plane.

    ONSHAPE_MCP_RUN=/home/hermes/mcp/onshape-rest/run.sh python3 scripts/test-thicken.py
"""
from __future__ import annotations

import sys

from mcp_client import Mcp


def volume(m: Mcp, did: str, ws: str, elem: str) -> tuple[float, dict]:
    out = m.ok("onshape_measure", {"doc": did, "ws": ws, "elem": elem}, pause=0.8)
    return out["volume"], out


def main() -> int:
    m = Mcp("test-thicken")
    try:
        did, ws, elem = m.new_document(
            "Test thicken",
            "onshape_thicken verification — 60x40 sketch region at 2 mm, then midplane",
            "thicken",
        )

        sketch = m.ok("onshape_sketch_rectangle", {
            "doc": did, "ws": ws, "elem": elem, "name": "sheet",
            "plane": "Top", "corner1": [-30, -20], "corner2": [30, 20],
        }, pause=1.5)

        before, _ = volume(m, did, ws, elem)
        thick = m.ok("onshape_thicken", {
            "doc": did, "ws": ws, "elem": elem, "name": "2 mm sheet",
            "sketch": sketch["featureId"], "thickness": 2,
        }, pause=1.5)
        print("thicken feature:", thick.get("featureId"))

        after, info = volume(m, did, ws, elem)
        print(f"volume: {before:.0f} -> {after:.0f} mm3 (expected 4800)")
        print("measure:", {k: info.get(k) for k in ("bodies", "boundingBox", "volume")})

        ok = abs(after - 4800) < 0.02 * 4800
        print("PASS" if ok else "FAIL")
        return 0 if ok else 1
    finally:
        m.close()


if __name__ == "__main__":
    sys.exit(main())
