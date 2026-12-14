"""Regression tests for the Antigravity Unreal MCP stdio bridge and settings server."""

import http.server
import json
import os
import re
import subprocess
import tempfile
import threading
import unittest
from pathlib import Path


PACKAGE = Path(__file__).resolve().parents[1] / "plugins" / "unreal-engine"
SERVER = PACKAGE / "scripts" / "unreal-mcp-server.mjs"


class McpClientProcess:
    def __init__(self, data_dir: Path):
        env = dict(os.environ)
        env["UNREAL_MCP_DATA_DIR"] = str(data_dir)
        self.proc = subprocess.Popen(
            ["node", str(SERVER)],
            stdin=subprocess.PIPE,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            text=True,
            encoding="utf-8",
            env=env,
        )
        self.next_id = 1

    def __enter__(self):
        resp = self.request(
            "initialize",
            {
                "protocolVersion": "2025-03-26",
                "capabilities": {},
                "clientInfo": {"name": "test-harness", "version": "1.0"},
            },
        )
        assert "result" in resp, resp
        manifest = json.loads((PACKAGE / "plugin.json").read_text(encoding="utf-8"))
        assert resp["result"]["serverInfo"]["version"] == manifest["version"]
        self.notify("notifications/initialized")
        return self

    def __exit__(self, exc_type, exc, tb):
        if self.proc.stdin:
            self.proc.stdin.close()
        self.proc.wait(timeout=5)
        if self.proc.stdout:
            self.proc.stdout.close()
        if self.proc.stderr:
            self.proc.stderr.close()

    def notify(self, method: str, params=None):
        msg = {"jsonrpc": "2.0", "method": method}
        if params is not None:
            msg["params"] = params
        self.proc.stdin.write(json.dumps(msg) + "\n")
        self.proc.stdin.flush()

    def request(self, method: str, params=None):
        req_id = self.next_id
        self.next_id += 1
        msg = {"jsonrpc": "2.0", "id": req_id, "method": method}
        if params is not None:
            msg["params"] = params
        self.proc.stdin.write(json.dumps(msg) + "\n")
        self.proc.stdin.flush()
        notifications = []
        while True:
            line = self.proc.stdout.readline()
            if not line:
                stderr = self.proc.stderr.read() if self.proc.stderr else ""
                raise RuntimeError(f"MCP server closed stdout unexpectedly. stderr={stderr!r}")
            parsed = json.loads(line)
            if parsed.get("id") == req_id:
                parsed["_notifications"] = notifications
                return parsed
            notifications.append(parsed)


class MockUnrealMcpServer:
    def __init__(self, sse_for_calls: bool = False):
        self.sse_for_calls = sse_for_calls
        self.session_id = "mock-ue-session-1"
        self.seen_session_headers = []
        parent = self

        class Handler(http.server.BaseHTTPRequestHandler):
            def log_message(self, format, *args):
                pass

            def do_POST(self):
                length = int(self.headers.get("Content-Length", "0"))
                body = json.loads(self.rfile.read(length).decode("utf-8"))
                method = body.get("method")
                req_id = body.get("id")
                sid = self.headers.get("Mcp-Session-Id")
                parent.seen_session_headers.append((method, sid))

                if method == "initialize":
                    payload = {
                        "jsonrpc": "2.0",
                        "id": req_id,
                        "result": {
                            "protocolVersion": "2025-03-26",
                            "serverInfo": {"name": "MockUnrealMCP", "version": "5.9.0"},
                            "_meta": {
                                "com.epicgames.unrealengine/instance": {
                                    "projectName": "LyraStarterGame",
                                    "engineVersion": "5.9.0",
                                }
                            },
                        },
                    }
                    self.send_response(200)
                    self.send_header("Content-Type", "application/json")
                    self.send_header("Mcp-Session-Id", parent.session_id)
                    self.end_headers()
                    self.wfile.write(json.dumps(payload).encode("utf-8"))
                    return

                if method == "notifications/initialized":
                    self.send_response(202)
                    self.end_headers()
                    return

                if sid != parent.session_id:
                    self.send_response(404)
                    self.end_headers()
                    self.wfile.write(b"Unknown session")
                    return

                if method == "tools/list":
                    payload = {
                        "jsonrpc": "2.0",
                        "id": req_id,
                        "result": {
                            "tools": [
                                {
                                    "name": "list_toolsets",
                                    "description": "List available UE toolsets",
                                    "inputSchema": {"type": "object", "properties": {}},
                                },
                                {
                                    "name": "get_selected_actors",
                                    "description": "Read selected actors",
                                    "inputSchema": {"type": "object", "properties": {}},
                                },
                            ]
                        },
                    }
                    self.send_response(200)
                    self.send_header("Content-Type", "application/json")
                    self.end_headers()
                    self.wfile.write(json.dumps(payload).encode("utf-8"))
                    return

                if method == "tools/call":
                    tool_name = (body.get("params") or {}).get("name")
                    payload = {
                        "jsonrpc": "2.0",
                        "id": req_id,
                        "result": {
                            "content": [
                                {
                                    "type": "text",
                                    "text": json.dumps({"tool": tool_name, "actors": ["BP_Hero_01"]}),
                                }
                            ]
                        },
                    }
                    if parent.sse_for_calls:
                        self.send_response(200)
                        self.send_header("Content-Type", "text/event-stream")
                        self.end_headers()
                        sse = f"event: message\ndata: {json.dumps(payload)}\n\n"
                        self.wfile.write(sse.encode("utf-8"))
                    else:
                        self.send_response(200)
                        self.send_header("Content-Type", "application/json")
                        self.end_headers()
                        self.wfile.write(json.dumps(payload).encode("utf-8"))
                    return

                self.send_response(400)
                self.end_headers()

        self.httpd = http.server.ThreadingHTTPServer(("127.0.0.1", 0), Handler)
        self.port = self.httpd.server_address[1]
        self.thread = threading.Thread(target=self.httpd.serve_forever, daemon=True)

    def __enter__(self):
        self.thread.start()
        return self

    def __exit__(self, exc_type, exc, tb):
        self.httpd.shutdown()
        self.httpd.server_close()
        self.thread.join(timeout=3)


class McpServerTest(unittest.TestCase):
    def test_antigravity_tool_name_length_limit(self):
        plugin_name = json.loads((PACKAGE / "plugin.json").read_text(encoding="utf-8"))["name"]
        servers = json.loads((PACKAGE / "mcp_config.json").read_text(encoding="utf-8"))["mcpServers"]
        self.assertEqual(len(servers), 1)
        server_key = next(iter(servers))

        with tempfile.TemporaryDirectory() as tmp, McpClientProcess(Path(tmp) / "plugin_data") as client:
            local_tools = [t["name"] for t in client.request("tools/list")["result"]["tools"]]

        ue_core_tools = [
            "list_toolsets",
            "describe_toolset",
            "describe_toolsets",
            "describe_tools",
            "call_tool",
            "BuildAndRenderRepositionSequence",
            "Remove3DAnnotationsFromSelection",
            "SetShowAnnotationsInViewport",
            "SetVisibleAnnotationGroups",
        ]
        for prefix_owner in (plugin_name, PACKAGE.name):
            for tool_name in [*local_tools, *ue_core_tools]:
                full_name = f"mcp_{prefix_owner}_{server_key}_{tool_name}"
                self.assertRegex(
                    full_name,
                    re.compile(r"^[a-zA-Z0-9_-]{1,64}$"),
                    f"Tool name exceeds 64 chars or uses invalid chars: {full_name!r} (len={len(full_name)})",
                )

    def test_defaults_and_ui_resource(self):
        with tempfile.TemporaryDirectory() as tmp:
            data_dir = Path(tmp) / "plugin_data"
            with McpClientProcess(data_dir) as client:
                res_list = client.request("resources/list")["result"]["resources"]
                self.assertEqual(res_list[0]["uri"], "ui://unreal-mcp/settings.html")
                self.assertEqual(res_list[0]["mimeType"], "text/html;profile=mcp-app")

                read_res = client.request("resources/read", {"uri": "ui://unreal-mcp/settings.html"})["result"]
                html = read_res["contents"][0]["text"]
                self.assertIn('value="127.0.0.1"', html)
                self.assertIn('value="8000"', html)
                self.assertIn('value="/mcp"', html)

                opened = client.request(
                    "tools/call", {"name": "open_settings", "arguments": {}}
                )["result"]["structuredContent"]
                self.assertEqual(opened["url"], "http://127.0.0.1:8000/mcp")
                self.assertEqual(opened["source"], "default")
                self.assertEqual(opened["values"], {"ip": "127.0.0.1", "port": 8000, "path": "/mcp"})
                self.assertFalse((data_dir / "endpoint.json").exists())

                status = client.request(
                    "tools/call", {"name": "ue_status", "arguments": {}}
                )["result"]["structuredContent"]
                self.assertEqual(status["url"], "http://127.0.0.1:8000/mcp")

    def test_persistence_validation_ipv6_https_and_reset(self):
        with tempfile.TemporaryDirectory() as tmp:
            data_dir = Path(tmp) / "plugin_data"
            with McpClientProcess(data_dir) as client:
                saved = client.request(
                    "tools/call",
                    {"name": "save_settings", "arguments": {"ip": "::1", "port": 8123, "path": "/ue/mcp"}},
                )["result"]
                self.assertFalse(saved.get("isError", False))
                self.assertEqual(saved["structuredContent"]["url"], "http://[::1]:8123/ue/mcp")
                self.assertEqual(saved["structuredContent"]["source"], "custom")

                for bad in (
                    {"ip": "http://127.0.0.1", "port": 8000, "path": "/mcp"},
                    {"ip": "127.0.0.1:8000", "port": 8000, "path": "/mcp"},
                    {"ip": "999.1.1", "port": 8000, "path": "/mcp"},
                    {"ip": "127.0.0.1", "port": 0, "path": "/mcp"},
                    {"ip": "127.0.0.1", "port": 65536, "path": "/mcp"},
                    {"ip": "127.0.0.1", "port": 8000, "path": "mcp"},
                    {"ip": "127.0.0.1", "port": 8000, "path": "/mcp?a=1"},
                    {"ip": "127.0.0.1", "port": 8000, "path": "/mcp space"},
                ):
                    err = client.request(
                        "tools/call", {"name": "save_settings", "arguments": bad}
                    )["result"]
                    self.assertTrue(err.get("isError"), f"Expected rejection for {bad}")

            with McpClientProcess(data_dir) as client2:
                opened = client2.request(
                    "tools/call", {"name": "open_settings", "arguments": {}}
                )["result"]["structuredContent"]
                self.assertEqual(opened["url"], "http://[::1]:8123/ue/mcp")

                checked = client2.request(
                    "tools/call", {"name": "check_connection", "arguments": {}}
                )["result"]["structuredContent"]
                self.assertEqual(checked["url"], "http://[::1]:8123/ue/mcp")

                reset = client2.request(
                    "tools/call", {"name": "reset_settings", "arguments": {}}
                )["result"]["structuredContent"]
                self.assertEqual(reset["url"], "http://127.0.0.1:8000/mcp")
                self.assertEqual(reset["source"], "default")
                self.assertTrue((data_dir / "endpoint.json.bak").exists())

            (data_dir / "endpoint.json").write_text(
                json.dumps({"url": "https://ue.internal:8443/mcp"}), encoding="utf-8"
            )
            with McpClientProcess(data_dir) as client3:
                saved_https = client3.request(
                    "tools/call",
                    {"name": "save_settings", "arguments": {"ip": "ue.internal", "port": 9443, "path": "/v2"}},
                )["result"]["structuredContent"]
                self.assertEqual(saved_https["url"], "https://ue.internal:9443/v2")
                self.assertEqual(saved_https["scheme"], "https")

    def test_upstream_forwarding_json_and_sse(self):
        for sse_mode in (False, True):
            with self.subTest(sse_mode=sse_mode), tempfile.TemporaryDirectory() as tmp, MockUnrealMcpServer(
                sse_for_calls=sse_mode
            ) as mock:
                data_dir = Path(tmp) / "plugin_data"
                with McpClientProcess(data_dir) as client:
                    saved = client.request(
                        "tools/call",
                        {
                            "name": "save_settings",
                            "arguments": {"ip": "127.0.0.1", "port": mock.port, "path": "/mcp"},
                        },
                    )["result"]["structuredContent"]
                    self.assertTrue(saved["connection"]["connected"])
                    self.assertEqual(saved["connection"]["toolCount"], 2)
                    self.assertEqual(saved["connection"]["instanceMeta"]["projectName"], "LyraStarterGame")

                    tools = client.request("tools/list")["result"]["tools"]
                    names = [t["name"] for t in tools]
                    self.assertIn("open_settings", names)
                    self.assertIn("list_toolsets", names)
                    self.assertIn("get_selected_actors", names)

                    call_res = client.request(
                        "tools/call", {"name": "get_selected_actors", "arguments": {}}
                    )["result"]
                    self.assertFalse(call_res.get("isError", False))
                    payload = json.loads(call_res["content"][0]["text"])
                    self.assertEqual(payload["actors"], ["BP_Hero_01"])
                    self.assertTrue(
                        any(m == "tools/call" and sid == mock.session_id for m, sid in mock.seen_session_headers)
                    )


if __name__ == "__main__":
    unittest.main()
