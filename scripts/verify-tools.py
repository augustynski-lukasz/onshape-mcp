#!/usr/bin/env python3
"""One verification pass over the tools that have payload tests but no measured run yet.

Every check does the same thing: build the smallest model that exercises the tool, then look at a
NUMBER (body count, volume, bbox) instead of the returned status. A tool that returns
`creationApplied: true` and leaves the measurement untouched is reported as FAIL — that is the
silent no-op this pass exists to catch.

Usage:
    python3 scripts/verify-tools.py --doc <did> --ws <wsid> [--only wrap,rib] [--keep]

Needs the stdio server at ../run.sh (or ONSHAPE_MCP_RUN) and valid credentials in its environment.
Each check works in its own scratch Part Studio, so a failure cannot poison the next one.
"""
from __future__ import annotations

import argparse
import json
import os
import subprocess
import sys
import time

RUN = os.environ.get("ONSHAPE_MCP_RUN", os.path.join(os.path.dirname(__file__), "..", "run.sh"))


class Mcp:
    def __init__(self) -> None:
        env = dict(os.environ)
        # keep big feature lists inline; the server otherwise spills them to disk
        env.setdefault("ONSHAPE_MCP_MAX_RESPONSE_BYTES", "8000000")
        self.proc = subprocess.Popen(
            [RUN], stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True, bufsize=1, env=env
        )
        self.id = 0
        self._send({"jsonrpc": "2.0", "id": 1, "method": "initialize",
                    "params": {"protocolVersion": "2025-06-18", "capabilities": {},
                               "clientInfo": {"name": "verify", "version": "1"}}})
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

    def call(self, name: str, args: dict, pause: float = 0.7) -> tuple[bool, dict]:
        time.sleep(pause)
        self.id += 1
        self._send({"jsonrpc": "2.0", "id": self.id, "method": "tools/call",
                    "params": {"name": name, "arguments": args}})
        response = self._read() or {}
        result = response.get("result", {})
        text = "".join(c.get("text", "") for c in result.get("content", []) if c.get("type") == "text")
        try:
            payload = json.loads(text)
        except Exception:
            payload = {"raw": text[:400]}
        return bool(result.get("isError")), payload

    def close(self) -> None:
        if self.proc.stdin:
            self.proc.stdin.close()
        self.proc.terminate()


def unwrap(payload: dict) -> dict:
    """The server spills large responses to a file; read it back."""
    if isinstance(payload, dict) and "saved_to" in payload:
        with open(payload["saved_to"]) as handle:
            data = json.load(handle)
        return data.get("result", data)
    return payload.get("result", payload)


class Checker:
    def __init__(self, mcp: Mcp, doc: str, ws: str) -> None:
        self.mcp = mcp
        self.doc = doc
        self.ws = ws
        self.results: list[tuple[str, str, str]] = []

    # -- helpers ---------------------------------------------------------
    def studio(self, name: str) -> str:
        _, out = self.mcp.call("onshape_create_part_studio", {"doc": self.doc, "ws": self.ws, "name": name})
        return out["result"]["id"]

    def measure(self, elem: str) -> dict:
        return self.mcp.call("onshape_measure", {"doc": self.doc, "ws": self.ws, "elem": elem})[1].get("result", {})

    def bodies(self, elem: str) -> list[dict]:
        return unwrap(self.mcp.call("onshape_get_body_details", {"doc": self.doc, "ws": self.ws, "elem": elem})[1]).get("bodies", [])

    def record(self, tool: str, ok: bool, detail: str) -> None:
        self.results.append((tool, "PASS" if ok else "FAIL", detail))

    # -- checks ----------------------------------------------------------
    def check_split(self) -> None:
        elem = self.studio("verify split")
        _, sketch = self.mcp.call("onshape_sketch_rectangle", {
            "doc": self.doc, "ws": self.ws, "elem": elem, "plane": "Front",
            "corner1": [-50, -25], "corner2": [50, 25], "name": "box"})
        self.mcp.call("onshape_extrude", {"doc": self.doc, "ws": self.ws, "elem": elem,
                                          "sketch": sketch["result"]["featureId"], "depth": 40, "op": "NEW"})
        bodies = self.bodies(elem)
        _, plane = self.mcp.call("onshape_offset_plane", {"doc": self.doc, "ws": self.ws, "elem": elem,
                                                          "base_plane": "Right", "offset": 0, "name": "mid"})
        self.mcp.call("onshape_split", {"doc": self.doc, "ws": self.ws, "elem": elem,
                                        "targets": [bodies[0]["id"]],
                                        "tool_feature": plane["result"]["featureId"], "name": "half"})
        after = self.measure(elem)
        self.record("onshape_split", after.get("bodies") == 2,
                    f"bodies={after.get('bodies')} vol={round(after.get('volume', 0))}")

    def check_delete_bodies(self) -> None:
        elem = self.studio("verify delete bodies")
        _, sketch = self.mcp.call("onshape_sketch_rectangle", {
            "doc": self.doc, "ws": self.ws, "elem": elem, "plane": "Front",
            "corner1": [0, 0], "corner2": [40, 40], "name": "box"})
        self.mcp.call("onshape_extrude", {"doc": self.doc, "ws": self.ws, "elem": elem,
                                          "sketch": sketch["result"]["featureId"], "depth": 10, "op": "NEW"})
        bodies = self.bodies(elem)
        self.mcp.call("onshape_delete_bodies", {"doc": self.doc, "ws": self.ws, "elem": elem,
                                                "body_ids": [bodies[0]["id"]], "name": "drop"})
        after = self.measure(elem)
        self.record("onshape_delete_bodies", after.get("bodies") == 0,
                    f"bodies={after.get('bodies')}")

    def check_intersection_and_sweep(self) -> None:
        elem = self.studio("verify 3d sweep")
        for plane, radius in (("Front", 20), ("Right", 15)):
            _, sketch = self.mcp.call("onshape_sketch_circle", {
                "doc": self.doc, "ws": self.ws, "elem": elem, "plane": plane,
                "center": [0, 0], "radius": radius, "name": f"c{radius}"})
            self.mcp.call("onshape_extrude", {"doc": self.doc, "ws": self.ws, "elem": elem,
                                              "sketch": sketch["result"]["featureId"], "depth": 100, "op": "NEW"})
        cylinders = [f["id"] for b in self.bodies(elem) for f in b.get("faces", [])
                     if "Cylinder" in (f.get("surface") or {}).get("btType", "")]
        if len(cylinders) < 2:
            self.record("onshape_intersection_curve", False, "could not find two cylindrical faces")
            return
        _, curve = self.mcp.call("onshape_intersection_curve", {
            "doc": self.doc, "ws": self.ws, "elem": elem, "group1": [cylinders[0]],
            "group2": [cylinders[1]], "name": "isect"})
        curve_id = curve.get("result", {}).get("featureId")
        length = self.mcp.call("onshape_eval_featurescript", {
            "doc": self.doc, "ws": self.ws, "elem": elem,
            "script": 'function(context is Context, queries) { return evLength(context, '
                      '{"entities" : qCreatedBy(makeId("' + str(curve_id) + '"), EntityType.EDGE)}); }'})
        ok_curve = not length[0] and bool(length[1].get("result"))
        self.record("onshape_intersection_curve", ok_curve, f"length={length[1].get('result', {}).get('value')}")

        _, plane = self.mcp.call("onshape_construction_plane", {
            "doc": self.doc, "ws": self.ws, "elem": elem, "type": "curve_point",
            "entities": [curve_id], "name": "pl-cp"})
        plane_id = plane.get("result", {}).get("featureId")
        self.record("onshape_construction_plane", bool(plane_id), f"featureId={plane_id}")
        if not plane_id:
            return
        _, wire = self.mcp.call("onshape_sketch_circle", {
            "doc": self.doc, "ws": self.ws, "elem": elem, "plane": "Front",
            "plane_feature": plane_id, "center": [0, 0], "radius": 3, "name": "wire"})
        before = self.measure(elem).get("bodies", 0)
        self.mcp.call("onshape_sweep", {"doc": self.doc, "ws": self.ws, "elem": elem,
                                        "profile": wire["result"]["featureId"],
                                        "path_feature": curve_id, "name": "pipe"})
        after = self.measure(elem).get("bodies", 0)
        self.record("onshape_sweep (3D curve)", after > before, f"bodies {before} -> {after}")

    def check_wrap(self) -> None:
        elem = self.studio("verify wrap")
        _, sketch = self.mcp.call("onshape_sketch_circle", {
            "doc": self.doc, "ws": self.ws, "elem": elem, "plane": "Front",
            "center": [0, 0], "radius": 30, "name": "cyl"})
        self.mcp.call("onshape_extrude", {"doc": self.doc, "ws": self.ws, "elem": elem,
                                          "sketch": sketch["result"]["featureId"], "depth": 100, "op": "NEW"})
        _, pad = self.mcp.call("onshape_sketch_rectangle", {
            "doc": self.doc, "ws": self.ws, "elem": elem, "plane": "Front",
            "corner1": [30, -5], "corner2": [40, 5], "name": "pad"})
        self.mcp.call("onshape_extrude", {"doc": self.doc, "ws": self.ws, "elem": elem,
                                          "sketch": pad["result"]["featureId"], "depth": 10, "op": "NEW"})
        bodies = self.bodies(elem)
        dest = [f["id"] for b in bodies for f in b.get("faces", [])
                if "Cylinder" in (f.get("surface") or {}).get("btType", "")]
        source = [f["id"] for b in bodies for f in b.get("faces", [])
                  if "Plane" in (f.get("surface") or {}).get("btType", "")
                  and abs((f.get("box") or {}).get("minCorner", {}).get("x", 0) - 0.03) < 1e-6]
        if not dest or not source:
            self.record("onshape_wrap", False, "could not find source/destination faces")
            return
        before = self.measure(elem).get("volume", 0)
        self.mcp.call("onshape_wrap", {"doc": self.doc, "ws": self.ws, "elem": elem,
                                       "source": [source[0]], "destination": [dest[0]],
                                       "op": "REMOVE", "thickness": 2, "name": "emboss"})
        after = self.measure(elem).get("volume", 0)
        self.record("onshape_wrap", abs(after - before) > 1, f"vol {round(before)} -> {round(after)}")

    def check_rib(self) -> None:
        elem = self.studio("verify rib")
        _, sketch = self.mcp.call("onshape_sketch_rectangle", {
            "doc": self.doc, "ws": self.ws, "elem": elem, "plane": "Front",
            "corner1": [-50, -25], "corner2": [50, 25], "name": "box"})
        self.mcp.call("onshape_extrude", {"doc": self.doc, "ws": self.ws, "elem": elem,
                                          "sketch": sketch["result"]["featureId"], "depth": 40, "op": "NEW"})
        bodies = self.bodies(elem)
        _, line = self.mcp.call("onshape_sketch_line", {
            "doc": self.doc, "ws": self.ws, "elem": elem, "plane": "Front",
            "start": [0, 25], "end": [0, 60], "name": "fin"})
        before = self.measure(elem).get("volume", 0)
        self.mcp.call("onshape_add_spec_feature", {
            "doc": self.doc, "ws": self.ws, "elem": elem, "feature_type": "rib", "name": "rib",
            "values": {"profiles": {"query": 'query = qCreatedBy(id + "' + line["result"]["featureId"] + '", EntityType.EDGE);'},
                       "parts": [bodies[0]["id"]], "thickness": 10, "oppositeDirection": True}})
        after = self.measure(elem).get("volume", 0)
        self.record("rib", abs(after - before) > 1, f"vol {round(before)} -> {round(after)}")

    def run(self, only: set[str]) -> None:
        checks = [
            ("split", self.check_split),
            ("delete_bodies", self.check_delete_bodies),
            ("3d_sweep", self.check_intersection_and_sweep),
            ("wrap", self.check_wrap),
            ("rib", self.check_rib),
        ]
        for name, fn in checks:
            if only and name not in only:
                continue
            try:
                fn()
            except Exception as error:  # a broken check must not stop the pass
                self.record(name, False, f"exception: {error}")

        width = max(len(name) for name, _, _ in self.results) if self.results else 10
        print("\n=== verification pass ===")
        for name, status, detail in self.results:
            print(f"{name:<{width}}  {status:<5} {detail}")
        failures = [r for r in self.results if r[1] == "FAIL"]
        print(f"\n{len(self.results) - len(failures)}/{len(self.results)} passed")
        sys.exit(1 if failures else 0)


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--doc", required=True)
    parser.add_argument("--ws", required=True)
    parser.add_argument("--only", default="", help="comma-separated check names: split,delete_bodies,3d_sweep,wrap,rib")
    args = parser.parse_args()
    mcp = Mcp()
    try:
        Checker(mcp, args.doc, args.ws).run({s.strip() for s in args.only.split(",") if s.strip()})
    finally:
        mcp.close()
    return 0


if __name__ == "__main__":
    sys.exit(main())
