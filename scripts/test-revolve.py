#!/usr/bin/env python3
"""Verify `onshape_revolve` in its own document inside the Tests folder.

A rectangle 20 mm wide (x 10..30) and 40 mm tall, spun 360 degrees around a construction line on the
axis, must give a tube: pi * (30^2 - 10^2) * 40 = 100 531 mm3.

    ONSHAPE_MCP_RUN=/home/hermes/mcp/onshape-rest/run.sh python3 scripts/test-revolve.py
"""
from __future__ import annotations

import math
import sys

from mcp_client import Mcp


def main() -> int:
    m = Mcp("test-revolve")
    try:
        did, ws, elem = m.new_document(
            "Test revolve",
            "onshape_revolve verification — rectangle x 10..30, y 0..40, axis on x = 0, 360 deg",
            "revolve",
        )

        sketch = m.ok("onshape_create_sketch", {
            "doc": did, "ws": ws, "elem": elem, "name": "profile and axis", "plane": "Front",
            "entities": [
                {"type": "rectangle", "corner1": [10, 0], "corner2": [30, 40]},
                {"type": "line", "construction": True, "start": [0, 0], "end": [0, 40]},
            ],
        }, pause=1.5)
        print("sketch:", sketch.get("featureId"))

        rev = m.ok("onshape_revolve", {
            "doc": did, "ws": ws, "elem": elem, "name": "tube",
            "sketch": sketch["featureId"], "angle": 360,
        }, pause=1.8)
        print("revolve feature:", rev.get("featureId"))

        out = m.ok("onshape_measure", {"doc": did, "ws": ws, "elem": elem}, pause=0.9)
        expected = math.pi * (30**2 - 10**2) * 40
        print(f"bodies {out.get('bodies')}, volume {out['volume']:.0f} mm3, expected {expected:.0f}")
        print("bbox:", out.get("bbox"))

        ok = out.get("bodies") == 1 and abs(out["volume"] - expected) < 0.01 * expected
        print("PASS" if ok else "FAIL")
        return 0 if ok else 1
    finally:
        m.close()


if __name__ == "__main__":
    sys.exit(main())
