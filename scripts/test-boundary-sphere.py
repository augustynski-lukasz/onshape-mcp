#!/usr/bin/env python3
"""Build a sphere with a square hole and patch one opening with a boundary surface.

The point is a visual check of the claim "a boundary surface over a square hole in a sphere nearly
restores the sphere": four rim edges, each an arc on the sphere, with `match_curvature` against the
spherical face.

    ONSHAPE_MCP_RUN=/home/hermes/mcp/onshape-rest/run.sh python3 scripts/test-boundary-sphere.py
"""
from __future__ import annotations

import sys

from mcp_client import Mcp

RADIUS = 30.0
HOLE = 10.0  # half-width of the square tunnel


def main() -> int:
    m = Mcp("test-boundary-sphere")
    try:
        did, ws, elem = m.new_document(
            "Test boundary sphere",
            "boundary surface across a square hole in a sphere — visual check of curvature matching",
            "sphere",
        )

        # half-disc on the Front plane, revolved about the diameter: a sphere
        profile = m.ok("onshape_create_sketch", {
            "doc": did, "ws": ws, "elem": elem, "name": "half disc", "plane": "Front",
            "entities": [
                {"type": "arc", "center": [0, 0], "radius": RADIUS, "start_angle": 0, "end_angle": 180},
                {"type": "line", "start": [RADIUS, 0], "end": [-RADIUS, 0]},
                {"type": "line", "construction": True, "start": [-RADIUS - 10, 0], "end": [RADIUS + 10, 0]},
            ],
        }, pause=1.5)
        rev = m.call("onshape_revolve", {
            "doc": did, "ws": ws, "elem": elem, "name": "sphere",
            "sketch": profile["featureId"], "angle": 360,
        }, pause=1.8)
        print("revolve:", str(rev)[:140])
        if not (rev.get("result") or {}).get("featureId"):
            print("FAIL — sphere not built")
            return 1

        # square tunnel straight through, so the sphere gets two square openings
        hole = m.ok("onshape_sketch_rectangle", {
            "doc": did, "ws": ws, "elem": elem, "name": "square hole", "plane": "Top",
            "corner1": [-HOLE, -HOLE], "corner2": [HOLE, HOLE],
        }, pause=1.5)
        cut = m.call("onshape_extrude", {
            "doc": did, "ws": ws, "elem": elem, "name": "cut tunnel",
            "sketch": hole["featureId"], "depth": 2 * RADIUS + 10,
            "end_type": "SYMMETRIC", "op": "REMOVE",
        }, pause=1.8)
        print("cut:", str(cut)[:140])

        details = m.ok("onshape_get_body_details", {"doc": did, "ws": ws, "elem": elem}, pause=1.2)
        sphere_faces = []
        rim = []
        for body in details["bodies"]:
            print("body", body["id"], "faces", len(body.get("faces", [])), "edges", len(body.get("edges", [])))
            for face in body.get("faces", []):
                if "Sphere" in str((face.get("surface") or {}).get("btType", "")):
                    sphere_faces.append(face["id"])
            for edge in body.get("edges", []):
                geom = edge.get("geometry") or {}
                a, b = geom.get("startPoint"), geom.get("endPoint")
                if not a or not b:
                    continue
                if a["z"] < 0.001 and b["z"] < 0.001:
                    continue  # only the upper opening
                if max(abs(a["x"]), abs(a["y"]), abs(b["x"]), abs(b["y"])) <= HOLE / 1000 + 1e-6:
                    rim.append(edge["id"])
        print("spherical faces:", sphere_faces)
        print("upper rim edges:", rim)

        if len(rim) != 4:
            print("FAIL — expected four rim edges")
            return 1

        reference = sphere_faces[0] if sphere_faces else None
        u = [{"ids": [rim[0]], "condition": "match_curvature", "reference": [reference]},
             {"ids": [rim[2]], "condition": "match_curvature", "reference": [reference]}]
        v = [{"ids": [rim[1]], "condition": "match_curvature", "reference": [reference]},
             {"ids": [rim[3]], "condition": "match_curvature", "reference": [reference]}]
        bs = m.call("onshape_boundary_surface", {
            "doc": did, "ws": ws, "elem": elem, "name": "sphere patch",
            "u_profiles": u, "v_profiles": v,
        }, pause=1.8)
        print("boundary surface:", str(bs)[:180])
        feature = (bs.get("result") or {}).get("featureId")
        if not feature:
            print("FAIL — boundary surface not created")
            return 1

        # a sketch on the patch proves the surface is real and usable
        probe = m.call("onshape_sketch_circle", {
            "doc": did, "ws": ws, "elem": elem, "name": "on patch",
            "plane_feature": feature, "center": [0, 0], "radius": 3,
        }, pause=1.5)
        fid = (probe.get("result") or {}).get("featureId")
        print("sketch on patch:", fid)
        if fid:
            info = m.ok("onshape_get_sketch_info", {"doc": did, "ws": ws, "elem": elem, "sketch": fid}, pause=1.0)
            sketches = info.get("sketches") or []
            print("solve:", sketches[0].get("sketchSolveStatus") if sketches else None,
                  "matrix:", sketches[0].get("sketchMatrix") if sketches else None)

        print("PASS — geometry built, inspect the document")
        return 0
    finally:
        m.close()


if __name__ == "__main__":
    sys.exit(main())
