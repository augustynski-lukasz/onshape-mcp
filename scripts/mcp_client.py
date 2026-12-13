"""Minimal stdio client for the onshape-mcp server, shared by the per-tool test scripts."""
from __future__ import annotations

import json
import os
import subprocess
import time

RUN = os.environ.get("ONSHAPE_MCP_RUN", "/home/hermes/mcp/onshape-rest/run.sh")
TESTS_FOLDER = "22d43a893b69da87fba47a3a"


class Mcp:
    def __init__(self, client: str = "tool-test") -> None:
        # The per-tool tests verify with bodydetails/massproperties, so the post-write validation
        # read is wasted: it costs a second call in the same rate-limit bucket as the write itself.
        env = dict(os.environ, ONSHAPE_MCP_MAX_RESPONSE_BYTES="8000000", ONSHAPE_VALIDATE="0")
        self.p = subprocess.Popen(
            [RUN], stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True, bufsize=1, env=env
        )
        self.id = 0
        self.send({"jsonrpc": "2.0", "id": 0, "method": "initialize",
                   "params": {"protocolVersion": "2025-06-18", "capabilities": {},
                              "clientInfo": {"name": client, "version": "0"}}})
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

    def new_document(self, name: str, description: str, studio: str) -> tuple[str, str, str]:
        doc = self.ok("onshape_create_document", {
            "name": name, "public": True, "folder": TESTS_FOLDER, "description": description,
        })
        did = doc.get("id") or doc.get("documentId")
        ws = (doc.get("defaultWorkspace") or {}).get("id") or doc.get("workspaceId")
        if not did:
            raise RuntimeError(f"create_document returned no id: {str(doc)[:300]}")
        print(f"document: {did} / workspace {ws}")
        print(f"url: https://cad.onshape.com/documents/{did}/w/{ws}")
        elems = self.ok("onshape_get_elements", {"doc": did, "ws": ws})
        listed = elems["result"] if isinstance(elems, dict) and "result" in elems else elems
        if isinstance(listed, dict):
            listed = listed.get("result") or listed.get("items") or []
        listed = [e for e in listed if isinstance(e, dict)]
        existing = [e for e in listed if e.get("element_type") == "Part Studio"]
        if existing:
            # every new document already carries a Part Studio; a second one just splits the model
            elem = existing[0]["id"]
            print(f"part studio: {elem} ({existing[0].get('name')}, default)")
        else:
            ps = self.ok("onshape_create_part_studio", {"doc": did, "ws": ws, "name": studio})
            elem = ps["response"]["id"] if "response" in ps else ps.get("id")
            print(f"part studio: {elem}")
        return did, ws, elem

    def close(self) -> None:
        try:
            if self.p.stdin:
                self.p.stdin.close()
        finally:
            self.p.terminate()
