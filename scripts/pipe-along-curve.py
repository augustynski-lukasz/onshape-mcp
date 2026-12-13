#!/usr/bin/env python3
"""Build a pipe that follows the 3D curve where two surfaces meet.

The whole difficulty is one thing: a sketch made on a construction plane keeps the **global**
coordinate system, so an entity drawn at (0, 0) lands at the document origin, not at the point the
plane was placed on. On a curve-point plane that is the middle of the model — the profile sits far
from the path and the sweep silently produces nothing.

So the flow is: make the curve, make the plane on it, read the plane's coordinate system from a
throwaway sketch, place the profile at the curve point **in sketch coordinates**, then sweep.

Usage:
    ONSHAPE_MCP_RUN=/path/to/run.sh python3 scripts/pipe-along-curve.py --doc <did> --ws <wsid> \
        [--radius 20] [--cross 15] [--wire 3]
"""
from __future__ import annotations

import argparse
import json
import os
import subprocess
import sys
import time

RUN = os.environ.get("ONSHAPE_MCP_RUN") or os.path.join(os.path.dirname(__file__), "..", "run.sh")


class Mcp:
    def __init__(self) -> None:
        env = dict(os.environ)
        env.setdefault("ONSHAPE_MCP_MAX_RESPONSE_BYTES", "8000000")
        self.proc = subprocess.Popen([RUN], stdin=subprocess.PIPE, stdout=subprocess.PIPE,
                                     text=True, bufsize=1, env=env)
        self.id = 0
        self._send({"jsonrpc": "2.0", "id": 1, "method": "initialize",
                    "params": {"protocolVersion": "2025-06-18", "capabilities": {},
                               "clientInfo": {"name": "pipe", "version": "1"}}})
        self._read()
        self._send({"jsonrpc": "2.0", "method": "notifications/initialized", "params": {}})

    def _send(self, obj: dict) -> None:
        assert self.proc.stdin
        self.proc.stdin.write(json.dumps(obj) + "\n")
        self.proc.stdin.flush()

    def _read(self) -> dict | None:
        assert self.proc.stdout
        line = self.proc.stdout.readline()
        return json.loads(line) if line else None

    def call(self, name: str, args: dict, pause: float = 0.6) -> dict:
        time.sleep(pause)
        self.id += 1
        self._send({"jsonrpc": "2.0", "id": self.id, "method": "tools/call",
                    "params": {"name": name, "arguments": {**args, "validate": False}}})
        response = self._read() or {}
        result = response.get("result", {})
        text = "".join(c.get("text", "") for c in result.get("content", []) if c.get("type") == "text")
        payload = json.loads(text) if text.startswith("{") else {"raw": text}
        if result.get("isError"):
            raise RuntimeError(f"{name}: {payload.get('error') or payload}")
        return payload.get("result", payload)

    def close(self) -> None:
        if self.proc.stdin:
            self.proc.stdin.close()
        self.proc.terminate()


def eval_fs(mcp: Mcp, doc: str, ws: str, elem: str, script: str) -> object:
    out = mcp.call("onshape_eval_featurescript", {"doc": doc, "ws": ws, "elem": elem, "script": script})
    value = out.get("value", out)
    return value.get("value", value) if isinstance(value, dict) else value


def local_of(matrix: list[float], point: list[float]) -> tuple[float, float]:
    """Project a world point into the sketch's own coordinates.

    `sketchMatrix` is a row-major 4×4: the first three *columns* are the x, y and normal axes and the
    last column holds the translation, so the axes are matrix[0:3] / matrix[4:7] and the origin is
    (matrix[3], matrix[7], matrix[11]). Getting this wrong is what makes a profile land at the
    document origin and the sweep produce nothing."""
    origin = (matrix[3], matrix[7], matrix[11])
    rel = [point[i] - origin[i] for i in range(3)]
    u = sum(rel[i] * matrix[i] for i in range(3))
    v = sum(rel[i] * matrix[4 + i] for i in range(3))
    return u, v


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--doc", required=True)
    parser.add_argument("--ws", required=True)
    parser.add_argument("--radius", type=float, default=20, help="first cylinder radius, mm")
    parser.add_argument("--cross", type=float, default=15, help="second cylinder radius, mm")
    parser.add_argument("--wire", type=float, default=3, help="pipe wall radius, mm")
    args = parser.parse_args()

    mcp = Mcp()
    doc, ws = args.doc, args.ws
    try:
        studio = mcp.call("onshape_create_part_studio", {"doc": doc, "ws": ws, "name": "pipe along curve"})
        elem = studio["id"]
        for plane, radius in (("Front", args.radius), ("Right", args.cross)):
            sketch = mcp.call("onshape_sketch_circle", {"doc": doc, "ws": ws, "elem": elem, "plane": plane,
                                                        "center": [0, 0], "radius": radius, "name": f"c{radius}"})
            mcp.call("onshape_extrude", {"doc": doc, "ws": ws, "elem": elem,
                                         "sketch": sketch["featureId"], "depth": 100, "op": "NEW"})

        bodies = mcp.call("onshape_get_body_details", {"doc": doc, "ws": ws, "elem": elem})["bodies"]
        cylinders = [f["id"] for b in bodies for f in b.get("faces", [])
                     if "Cylinder" in (f.get("surface") or {}).get("btType", "")]
        curve = mcp.call("onshape_intersection_curve", {"doc": doc, "ws": ws, "elem": elem,
                                                        "group1": [cylinders[0]], "group2": [cylinders[1]],
                                                        "name": "isect"})
        curve_id = curve["featureId"]
        length = eval_fs(mcp, doc, ws, elem,
                         'function(context is Context, queries) { return evLength(context, {"entities" : '
                         f'qCreatedBy(makeId("{curve_id}"), EntityType.EDGE)}}); }}')
        print(f"curve length: {float(length) * 1000:.2f} mm")

        plane = mcp.call("onshape_construction_plane", {"doc": doc, "ws": ws, "elem": elem,
                                                        "type": "curve_point", "curve_feature": curve_id,
                                                        "name": "pl"})
        plane_id = plane["featureId"]

        # throwaway sketch: its matrix is the plane's coordinate system
        probe = mcp.call("onshape_sketch_circle", {"doc": doc, "ws": ws, "elem": elem, "plane": "Front",
                                                   "plane_feature": plane_id, "center": [0, 0],
                                                   "radius": 0.5, "name": "probe"})
        info = mcp.call("onshape_get_sketch_info", {"doc": doc, "ws": ws, "elem": elem,
                                                    "sketch": probe["featureId"]})
        sketches = info.get("sketches") or []
        probe_info = next((s for s in sketches if s.get("featureId") == probe["featureId"]), sketches[0])
        matrix = probe_info["sketchMatrix"]
        print(f"plane matrix: {matrix}")
        # the probe sketch stays; deleting it would also be fine but costs another call

        start = eval_fs(mcp, doc, ws, elem,
                        'function(context is Context, queries) { return evVertexPoint(context, {"vertex" : '
                        f'qNthElement(qCreatedBy(makeId("{curve_id}"), EntityType.VERTEX), 0)}}); }}')
        print(f"curve start (world, m): {start}")
        u_m, v_m = local_of(matrix, list(start))
        u, v = u_m * 1000, v_m * 1000
        print(f"curve start in sketch coordinates: ({u:.3f}, {v:.3f}) mm")

        wire = mcp.call("onshape_sketch_circle", {"doc": doc, "ws": ws, "elem": elem, "plane": "Front",
                                                  "plane_feature": plane_id, "center": [u, v],
                                                  "radius": args.wire, "name": "wire"})
        before = mcp.call("onshape_measure", {"doc": doc, "ws": ws, "elem": elem})
        mcp.call("onshape_sweep", {"doc": doc, "ws": ws, "elem": elem, "profile": wire["featureId"],
                                   "path_feature": curve_id, "name": "pipe"})
        after = mcp.call("onshape_measure", {"doc": doc, "ws": ws, "elem": elem})
        print(f"bodies {before['bodies']} -> {after['bodies']}, volume "
              f"{round(before['volume'])} -> {round(after['volume'])} mm3")
        added = after["volume"] - before["volume"]
        expected = 3.141592653589793 * args.wire ** 2 * float(length) * 1000
        print(f"tube volume {round(added)} vs analytic {round(expected)} mm3")
        return 0 if after["bodies"] > before["bodies"] else 1
    finally:
        mcp.close()


if __name__ == "__main__":
    sys.exit(main())
