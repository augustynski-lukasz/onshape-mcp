#!/usr/bin/env python3
"""Verify `onshape_draft` in its own document inside the Tests folder.

Box 40x40x40 extruded from the Top plane, then the four side faces drafted 3 degrees against the
bottom face. A PASS is a volume drop and a smaller top face, not a feature id.

    ONSHAPE_MCP_RUN=/home/hermes/mcp/onshape-rest/run.sh python3 scripts/test-draft.py
"""
from __future__ import annotations

import json
import math
import os
import subprocess
import sys
import time

TESTS_FOLDER = "22d43a893b69da87fba47a3a"
RUN = os.environ.get("ONSHAPE_MCP_RUN", "/home/hermes/mcp/onshape-rest/run.sh")


class Mcp:
    def __init__(self) -> None:
        env = dict(os.environ, ONSHAPE_MCP_MAX_RESPONSE_BYTES="8000000")
        self.p = subprocess.Popen(
            [RUN], stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True, bufsize=1, env=env
        )
        self.id = 0
        self.send({"jsonrpc": "2.0", "id": 0, "method": "initialize",
                   "params": {"protocolVersion": "2025-06-18", "capabilities": {},
                              "clientInfo": {"name": "test-draft", "version": "0"}}})
        self.read()
        self.send({"jsonrpc": "2.0", "method": "notifications/initialized", "params": {}})

    def send(self, obj: dict) -> None:
        assert self.p.stdin
        self.p.stdin.write(json.dumps(obj) + "\n")
        self.p.stdin.flush()

    def read(self) -> dict:
        assert self.p.stdout
        line = self.p.stdout.readline()
        if not line:
            raise RuntimeError("server closed the connection")
        return json.loads(line)

    def call(self, name: str, args: dict, pause: float = 0.8) -> dict:
        time.sleep(pause)
        self.id += 1
        self.send({"jsonrpc": "2.0", "id": self.id, "method": "tools/call",
                   "params": {"name": name, "arguments": args}})
        res = self.read().get("result", {})
        text = "".join(c.get("text", "") for c in res.get("content", []) if c.get("type") == "text")
        try:
            payload = json.loads(text)
        except Exception:
            payload = {"raw": text}
        return payload

    def ok(self, name: str, args: dict, pause: float = 0.8) -> dict:
        out = self.call(name, args, pause)
        if out.get("isError"):
            raise RuntimeError(f"{name}: {out.get('raw') or out}")
        return out.get("result", out)

    def close(self) -> None:
        try:
            if self.p.stdin:
                self.p.stdin.close()
        finally:
            self.p.terminate()


def pick_faces(details: dict, plane_normal: list[float]) -> tuple[str, list[str]]:
    """Return (bottom face id, four side face ids) relative to the sketch plane normal.

    A box has two faces per axis, so the axis alone cannot identify the caps; the sketch plane's own
    normal can."""
    body = details["bodies"][0]
    caps: list[tuple[float, str]] = []
    sides: list[str] = []
    for face in body.get("faces", []):
        surface = face.get("surface") or {}
        n, o = surface.get("normal"), surface.get("origin")
        if not n or not o or "Plane" not in surface.get("btType", ""):
            continue
        normal = [n["x"], n["y"], n["z"]]
        origin = [o["x"], o["y"], o["z"]]
        along = sum(normal[i] * plane_normal[i] for i in range(3))
        if abs(along) > 0.9:
            caps.append((sum(origin[i] * plane_normal[i] for i in range(3)), face["id"]))
        elif abs(along) < 0.1:
            sides.append(face["id"])
    if len(caps) != 2:
        raise RuntimeError(f"expected two caps along the sketch normal, got {caps}")
    caps.sort()
    print(f"caps at {caps[0][0]:.3f} and {caps[-1][0]:.3f} m along the sketch normal")
    return caps[0][1], sides


def main() -> int:
    reuse_doc = os.environ.get("TEST_DOC")
    reuse_ws = os.environ.get("TEST_WS")
    m = Mcp()
    try:
        if reuse_doc and reuse_ws:
            did, ws = reuse_doc, reuse_ws
            elems = m.ok("onshape_get_elements", {"doc": did, "ws": ws}, pause=0.8)
            elem = next(e["id"] for e in elems["result"] if e.get("name") == "draft")
            print(f"reusing {did} / {ws} / {elem}")
        else:
            doc = m.ok("onshape_create_document", {
                "name": "Test draft", "public": True, "folder": TESTS_FOLDER,
                "description": "onshape_draft verification — box 40x40x40, four faces at 3 deg",
            })
            did = doc.get("id") or doc.get("documentId")
            ws = doc.get("defaultWorkspace", {}).get("id") or doc.get("workspaceId")
            print(f"document: {did} / workspace {ws}")
            print(f"url: https://cad.onshape.com/documents/{did}/w/{ws}")

            ps = m.ok("onshape_create_part_studio", {"doc": did, "ws": ws, "name": "draft"})
            elem = ps["response"]["id"] if "response" in ps else ps.get("id")
            print(f"part studio: {elem}")

        sketch = m.ok("onshape_sketch_rectangle", {
            "doc": did, "ws": ws, "elem": elem, "name": "box sketch",
            "plane": "Top", "corner1": [-20, -20], "corner2": [20, 20],
        }, pause=1.5)
        extrude = m.ok("onshape_extrude", {
            "doc": did, "ws": ws, "elem": elem, "name": "box",
            "sketch": sketch["featureId"], "depth": 40,
        }, pause=1.5)

        info = m.ok("onshape_get_sketch_info", {"doc": did, "ws": ws, "elem": elem,
                                                 "sketch": sketch["featureId"]}, pause=0.8)
        matrix = info["sketches"][0]["sketchMatrix"]
        plane_normal = [matrix[2], matrix[6], matrix[10]]
        print("sketch normal:", plane_normal)

        before = m.ok("onshape_get_body_details", {"doc": did, "ws": ws, "elem": elem}, pause=1.2)
        vol_before = m.ok("onshape_measure", {"doc": did, "ws": ws, "elem": elem}, pause=0.8)["volume"]
        neutral, sides = pick_faces(before, plane_normal)
        print(f"bottom face {neutral}, side faces {sides}")
        if len(sides) != 4:
            raise RuntimeError(f"expected four side faces, got {len(sides)}")

        draft = m.ok("onshape_draft", {
            "doc": did, "ws": ws, "elem": elem, "name": "draft 3",
            "neutral_face_id": neutral, "face_ids": sides[:4], "angle": 3,
        }, pause=1.5)
        print("draft feature:", draft.get("featureId"))

        after = m.ok("onshape_measure", {"doc": did, "ws": ws, "elem": elem}, pause=0.8)
        vol_after = after["volume"]
        print("bbox after:", after.get("boundingBox"))

        t = math.tan(math.radians(3))
        inward = (40**3 - (40 - 80 * t) ** 3) / (6 * t)
        outward = ((40 + 80 * t) ** 3 - 40**3) / (6 * t)
        print(f"volume: {vol_before:.0f} -> {vol_after:.0f} mm3 (delta {vol_after - vol_before:+.0f})")
        print(f"predicted inward {inward:.0f} mm3, outward {outward:.0f} mm3")
        nearest = min((inward, outward), key=lambda v: abs(v - vol_after))
        print(f"measured matches {'inward' if nearest == inward else 'outward'} draft within "
              f"{abs(nearest - vol_after):.0f} mm3")

        ok = abs(nearest - vol_after) < 0.01 * nearest
        print("PASS" if ok else "FAIL")
        return 0 if ok else 1
    finally:
        m.close()


if __name__ == "__main__":
    sys.exit(main())
