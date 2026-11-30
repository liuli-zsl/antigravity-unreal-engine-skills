#!/usr/bin/env node
/**
 * Antigravity Unreal MCP stdio bridge and MCP App settings server.
 *
 * - Provides a pre-filled graphical settings UI (`ui://unreal-mcp/settings.html`)
 *   to configure the Unreal Editor MCP endpoint (IP/host, port, URL path) and
 *   persist it in `${PLUGIN_DATA}/endpoint.json`.
 * - Forwards all non-local MCP tool calls to the configured Unreal Editor
 *   Streamable HTTP endpoint (default: http://127.0.0.1:8000/mcp).
 * - Uses Node.js built-in modules only; stdout is reserved strictly for JSON-RPC.
 */

import fs from "node:fs";
import net from "node:net";
import os from "node:os";
import path from "node:path";
import readline from "node:readline";
import { fileURLToPath } from "node:url";

const VERSION = "0.1.4";
const PROTOCOL_VERSION = "2025-03-26";
const DEFAULTS = Object.freeze({ ip: "127.0.0.1", port: 8000, path: "/mcp" });
const DEFAULT_URL = "http://127.0.0.1:8000/mcp";
const SETTINGS_URI = "ui://unreal-mcp/settings.html";
const PROBE_TIMEOUT_MS = 2000;
const CALL_TIMEOUT_MS = 180000;

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PLUGIN_ROOT = path.resolve(__dirname, "..");
const SETTINGS_HTML_PATH = path.join(PLUGIN_ROOT, "assets", "settings.html");

const LOCAL_TOOL_NAMES = new Set([
  "open_unreal_settings",
  "unreal_mcp_status",
  "unreal_mcp_save_settings",
  "unreal_mcp_reset_settings",
  "unreal_mcp_check_connection",
]);

function getDataDir() {
  return (
    process.env.UNREAL_MCP_DATA_DIR ||
    process.env.PLUGIN_DATA ||
    path.join(
      os.homedir(),
      ".gemini",
      "antigravity",
      "plugin_data",
      "antigravity-unreal-engine-skills"
    )
  );
}

function getConfigPaths() {
  const dir = getDataDir();
  return {
    dir,
    config: path.join(dir, "endpoint.json"),
    backup: path.join(dir, "endpoint.json.bak"),
  };
}

function validateFields(fields) {
  if (!fields || typeof fields !== "object") {
    throw new Error("配置参数格式无效 / Invalid settings payload.");
  }
  let ip = fields.ip;
  const rawPath = fields.path;
  const port = fields.port;

  if (typeof ip !== "string") {
    throw new Error("IP 无效，请填写 IP 或主机名，例如 127.0.0.1。");
  }
  ip = ip.trim();
  if (ip.startsWith("[") && ip.endsWith("]") && ip.length > 2) {
    ip = ip.slice(1, -1);
  }
  if (
    !ip ||
    ip.length > 253 ||
    ip.includes("%") ||
    /[\s?#\\/@]/.test(ip) ||
    [...ip].some((ch) => ch.charCodeAt(0) < 32 || ch.charCodeAt(0) === 127)
  ) {
    throw new Error("IP 无效：不要包含协议、端口、路径或空白字符。");
  }

  const ipKind = net.isIP(ip);
  if (ipKind === 0) {
    if (ip.includes(":")) {
      throw new Error("IPv6 或主机名无效：不要附带端口号，请将端口填到端口号框。");
    }
    const stripped = ip.endsWith(".") ? ip.slice(0, -1) : ip;
    const labels = stripped.split(".");
    if (
      /^[0-9.]+$/.test(ip) ||
      !stripped ||
      labels.some((label) => !/^[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?$/.test(label))
    ) {
      throw new Error("IP 或主机名无效：请填写合法的 IPv4、IPv6 或主机名，例如 127.0.0.1。");
    }
  }

  if (
    typeof rawPath !== "string" ||
    !/^\/(?!\/)[^\s?#\\]*$/.test(rawPath) ||
    [...rawPath].some((ch) => ch.charCodeAt(0) < 32 || ch.charCodeAt(0) === 127) ||
    /%(?![0-9A-Fa-f]{2})/.test(rawPath)
  ) {
    throw new Error("URL 路径须以 / 开头，不能包含空格、查询参数、片段或无效转义，例如 /mcp。");
  }

  if (typeof port !== "number" || !Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("端口号必须是 1–65535 的整数，默认 8000。");
  }

  return { ip, port, path: rawPath };
}

function splitEndpoint(rawUrl) {
  if (typeof rawUrl !== "string" || !rawUrl.trim()) {
    throw new Error("Empty endpoint URL.");
  }
  if (
    [...rawUrl].some((ch) => ch.charCodeAt(0) < 32 || ch.charCodeAt(0) === 127 || /\s/.test(ch)) ||
    /[\\?#]/.test(rawUrl)
  ) {
    throw new Error("Invalid endpoint URL characters.");
  }
  const parsed = new URL(rawUrl);
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new Error("Endpoint protocol must be http or https.");
  }
  if (parsed.username || parsed.password || !parsed.hostname) {
    throw new Error("Endpoint URL must include a hostname without credentials.");
  }
  const scheme = parsed.protocol.slice(0, -1);
  let hostname = parsed.hostname;
  if (hostname.startsWith("[") && hostname.endsWith("]")) {
    hostname = hostname.slice(1, -1);
  }
  const port = parsed.port ? Number(parsed.port) : scheme === "https" ? 443 : 80;
  const endpointPath = parsed.pathname || "/";
  const values = validateFields({ ip: hostname, port, path: endpointPath });
  return { scheme, values };
}

function combineEndpoint(scheme, fields) {
  const clean = validateFields(fields);
  const host = clean.ip.includes(":") ? `[${clean.ip}]` : clean.ip;
  const url = `${scheme}://${host}:${clean.port}${clean.path}`;
  splitEndpoint(url);
  return { url, values: clean };
}

function readStoredConfig() {
  const { config } = getConfigPaths();
  if (!fs.existsSync(config)) {
    return {
      url: DEFAULT_URL,
      scheme: "http",
      values: { ...DEFAULTS },
      source: "default",
      note: "",
    };
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(config, "utf8"));
    if (!parsed || typeof parsed !== "object" || typeof parsed.url !== "string") {
      throw new Error("Missing string url field.");
    }
    const { scheme, values } = splitEndpoint(parsed.url);
    const { url } = combineEndpoint(scheme, values);
    const source = url === DEFAULT_URL ? "default" : "custom";
    return { url, scheme, values, source, note: "" };
  } catch {
    return {
      url: DEFAULT_URL,
      scheme: "http",
      values: { ...DEFAULTS },
      source: "corrupt",
      note: "已保存的 endpoint.json 格式无效，当前暂按默认值显示；点击保存或恢复默认值后将修复配置文件。",
    };
  }
}

function writeStoredUrl(nextUrl) {
  const { dir, config, backup } = getConfigPaths();
  fs.mkdirSync(dir, { recursive: true });
  if (fs.existsSync(config)) {
    fs.copyFileSync(config, backup);
  }
  const tmp = path.join(dir, `.endpoint.${process.pid}.${Date.now()}.tmp`);
  const payload = JSON.stringify(
    { url: nextUrl, updatedAt: new Date().toISOString() },
    null,
    2
  ) + "\n";
  fs.writeFileSync(tmp, payload, "utf8");
  fs.renameSync(tmp, config);
}

// Upstream Streamable HTTP session state
let upstreamState = {
  url: null,
  sessionId: null,
  instanceMeta: null,
  tools: [],
};
let upstreamRpcId = 1;

function resetUpstreamState() {
  upstreamState = {
    url: null,
    sessionId: null,
    instanceMeta: null,
    tools: [],
  };
}

function parseSsePayloads(bodyText, targetId) {
  const blocks = bodyText.split(/\r?\n\r?\n/);
  const parsed = [];
  for (const block of blocks) {
    const dataLines = [];
    for (const line of block.split(/\r?\n/)) {
      if (line.startsWith("data:")) {
        dataLines.push(line.slice(5).trimStart());
      }
    }
    if (dataLines.length === 0) continue;
    const raw = dataLines.join("\n").trim();
    if (!raw || raw === "[DONE]") continue;
    try {
      parsed.push(JSON.parse(raw));
    } catch {
      // Ignore non-JSON SSE events
    }
  }
  if (parsed.length === 0) {
    throw new Error("Empty or unparseable SSE response from Unreal MCP.");
  }
  if (targetId !== undefined && targetId !== null) {
    const match = parsed.find((item) => item && item.id === targetId);
    if (match) return match;
  }
  return parsed[parsed.length - 1];
}

async function postJsonRpc(url, payload, sessionId, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const headers = {
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
    };
    if (sessionId) {
      headers["Mcp-Session-Id"] = sessionId;
    }
    const res = await fetch(url, {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    const nextSessionId = res.headers.get("mcp-session-id") || sessionId || null;
    const text = await res.text();
    if (!res.ok) {
      const err = new Error(`HTTP ${res.status}${text ? `: ${text.slice(0, 300)}` : ""}`);
      err.httpStatus = res.status;
      throw err;
    }
    if (payload.id === undefined) {
      return { data: null, sessionId: nextSessionId };
    }
    if (!text.trim()) {
      return { data: {}, sessionId: nextSessionId };
    }
    const contentType = (res.headers.get("content-type") || "").toLowerCase();
    const data = contentType.includes("text/event-stream")
      ? parseSsePayloads(text, payload.id)
      : JSON.parse(text);
    return { data, sessionId: nextSessionId };
  } catch (err) {
    if (err && err.name === "AbortError") {
      throw new Error(`Request timed out after ${timeoutMs}ms`);
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

async function ensureUpstreamSession(url, timeoutMs) {
  if (upstreamState.url === url && upstreamState.sessionId) {
    return upstreamState.sessionId;
  }
  resetUpstreamState();
  const initId = upstreamRpcId++;
  const { data, sessionId } = await postJsonRpc(
    url,
    {
      jsonrpc: "2.0",
      id: initId,
      method: "initialize",
      params: {
        protocolVersion: PROTOCOL_VERSION,
        capabilities: {},
        clientInfo: { name: "antigravity-unreal-mcp-bridge", version: VERSION },
      },
    },
    null,
    timeoutMs
  );
  if (data && data.error) {
    throw new Error(data.error.message || JSON.stringify(data.error));
  }
  const result = (data && data.result) || {};
  const instanceMeta =
    (result._meta && result._meta["com.epicgames.unrealengine/instance"]) ||
    result.serverInfo ||
    null;

  try {
    await postJsonRpc(
      url,
      { jsonrpc: "2.0", method: "notifications/initialized" },
      sessionId,
      timeoutMs
    );
  } catch {
    // Some servers return 202/204 or ignore initialized notifications; do not fail handshake if optional.
  }

  upstreamState.url = url;
  upstreamState.sessionId = sessionId;
  upstreamState.instanceMeta = instanceMeta;
  return sessionId;
}

function isSessionExpiredError(err) {
  if (!err) return false;
  if (err.httpStatus === 404) return true;
  return /session/i.test(String(err.message || ""));
}

async function sendUpstreamRequest(url, method, params, timeoutMs) {
  let sessionId = await ensureUpstreamSession(url, Math.min(timeoutMs, PROBE_TIMEOUT_MS));
  const reqId = upstreamRpcId++;
  const payload = { jsonrpc: "2.0", id: reqId, method, params };
  try {
    const { data, sessionId: updatedSid } = await postJsonRpc(url, payload, sessionId, timeoutMs);
    if (updatedSid) upstreamState.sessionId = updatedSid;
    if (data && data.error) {
      const rpcErr = new Error(data.error.message || JSON.stringify(data.error));
      if (isSessionExpiredError(rpcErr)) {
        throw rpcErr;
      }
      return data;
    }
    return data;
  } catch (err) {
    if (!isSessionExpiredError(err)) {
      throw err;
    }
    resetUpstreamState();
    sessionId = await ensureUpstreamSession(url, Math.min(timeoutMs, PROBE_TIMEOUT_MS));
    const retryPayload = { jsonrpc: "2.0", id: upstreamRpcId++, method, params };
    const { data, sessionId: updatedSid } = await postJsonRpc(
      url,
      retryPayload,
      sessionId,
      timeoutMs
    );
    if (updatedSid) upstreamState.sessionId = updatedSid;
    return data;
  }
}

async function refreshUpstreamTools(url, timeoutMs = PROBE_TIMEOUT_MS) {
  const prevNames = upstreamState.tools.map((t) => t.name).join("\0");
  try {
    const resp = await sendUpstreamRequest(url, "tools/list", {}, timeoutMs);
    if (resp && resp.error) {
      throw new Error(resp.error.message || JSON.stringify(resp.error));
    }
    const rawTools = (resp && resp.result && Array.isArray(resp.result.tools)) ? resp.result.tools : [];
    const filtered = rawTools.filter((t) => t && typeof t.name === "string" && !LOCAL_TOOL_NAMES.has(t.name));
    upstreamState.tools = filtered;
    const nextNames = filtered.map((t) => t.name).join("\0");
    return {
      connected: true,
      toolCount: filtered.length,
      instanceMeta: upstreamState.instanceMeta,
      tools: filtered,
      changed: prevNames !== nextNames,
    };
  } catch (err) {
    resetUpstreamState();
    const changed = prevNames !== "";
    return {
      connected: false,
      toolCount: 0,
      instanceMeta: null,
      tools: [],
      changed,
      error: `无法连接到 Unreal MCP (${url})：${err instanceof Error ? err.message : String(err)}`,
    };
  }
}

const LOCAL_TOOLS = [
  {
    name: "open_unreal_settings",
    title: "Unreal Editor 连接",
    description:
      "Open the Unreal Editor MCP connection settings panel (IP, port, URL path) with pre-filled defaults and live connection status.",
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false },
    _meta: {
      ui: { resourceUri: SETTINGS_URI, visibility: ["model", "app"] },
      "com.google.antigravity/ui": {
        entrypoints: [
          { type: "aux_pane", title: "Unreal Editor 连接" },
          { type: "global", title: "Unreal Editor 连接" },
        ],
      },
    },
  },
  {
    name: "unreal_mcp_status",
    title: "检测 Unreal MCP 连接",
    description:
      "Probe the configured Unreal Editor MCP endpoint, report instance metadata, and refresh the forwarded Unreal tool list.",
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
    _meta: {
      ui: { visibility: ["model"] },
    },
  },
  {
    name: "unreal_mcp_save_settings",
    title: "保存 Unreal MCP 地址",
    description: "Validate and persist IP/host, port, and URL path for the Unreal MCP bridge.",
    inputSchema: {
      type: "object",
      properties: {
        ip: { type: "string" },
        port: { type: "integer", minimum: 1, maximum: 65535 },
        path: { type: "string" },
      },
      required: ["ip", "port", "path"],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    _meta: {
      ui: { resourceUri: SETTINGS_URI, visibility: ["app"] },
    },
  },
  {
    name: "unreal_mcp_reset_settings",
    title: "恢复默认 Unreal MCP 地址",
    description: "Restore and save the default http://127.0.0.1:8000/mcp Unreal MCP endpoint.",
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    _meta: {
      ui: { resourceUri: SETTINGS_URI, visibility: ["app"] },
    },
  },
  {
    name: "unreal_mcp_check_connection",
    title: "刷新 Unreal MCP 连接",
    description: "Probe the configured Unreal MCP endpoint from the settings panel.",
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
    _meta: {
      ui: { resourceUri: SETTINGS_URI, visibility: ["app"] },
    },
  },
];

function formatSummaryText(state, prefixNote) {
  const lines = [];
  if (prefixNote) lines.push(prefixNote);
  lines.push(`当前 Unreal MCP 地址：${state.url}（${state.source === "custom" ? "自定义" : state.source === "corrupt" ? "异常已回退默认" : "默认"}）`);
  if (state.connection.connected) {
    lines.push(`连接状态：已连接（当前发现 ${state.connection.toolCount} 个 Unreal MCP 工具）`);
  } else {
    lines.push(`连接状态：未连接（${state.connection.error || "编辑器未监听"}）`);
  }
  return lines.join("\n");
}

function buildStatePayload(stored, connection, noteOverride) {
  return {
    url: stored.url,
    scheme: stored.scheme,
    values: stored.values,
    defaults: DEFAULTS,
    source: stored.source,
    note: noteOverride !== undefined ? noteOverride : stored.note,
    connection: {
      connected: connection.connected,
      toolCount: connection.toolCount,
      instanceMeta: connection.instanceMeta,
      error: connection.error || null,
    },
  };
}

function sendJson(obj) {
  process.stdout.write(JSON.stringify(obj) + "\n");
}

function sendNotification(method, params) {
  sendJson(params !== undefined ? { jsonrpc: "2.0", method, params } : { jsonrpc: "2.0", method });
}

async function handleToolCall(params) {
  const name = params && params.name;
  const args = (params && params.arguments) || {};

  if (name === "open_unreal_settings" || name === "unreal_mcp_check_connection" || name === "unreal_mcp_status") {
    const stored = readStoredConfig();
    const conn = await refreshUpstreamTools(stored.url, PROBE_TIMEOUT_MS);
    const payload = buildStatePayload(stored, conn);
    return {
      result: {
        content: [{ type: "text", text: formatSummaryText(payload) }],
        structuredContent: payload,
      },
      notifyListChanged: conn.changed,
    };
  }

  if (name === "unreal_mcp_save_settings") {
    try {
      const current = readStoredConfig();
      const scheme = current.source === "custom" && current.scheme === "https" ? "https" : "http";
      const { url, values } = combineEndpoint(scheme, args);
      const changedUrl = url !== current.url || current.source === "corrupt";
      if (changedUrl) {
        writeStoredUrl(url);
        resetUpstreamState();
      }
      const nextStored = {
        url,
        scheme,
        values,
        source: url === DEFAULT_URL ? "default" : "custom",
        note: `已保存地址：${url}`,
      };
      const conn = await refreshUpstreamTools(url, PROBE_TIMEOUT_MS);
      const payload = buildStatePayload(nextStored, conn);
      return {
        result: {
          content: [{ type: "text", text: formatSummaryText(payload, `已保存地址：${url}`) }],
          structuredContent: payload,
        },
        notifyListChanged: changedUrl || conn.changed,
      };
    } catch (err) {
      return {
        result: {
          isError: true,
          content: [{ type: "text", text: err instanceof Error ? err.message : String(err) }],
        },
        notifyListChanged: false,
      };
    }
  }

  if (name === "unreal_mcp_reset_settings") {
    try {
      const current = readStoredConfig();
      const changedUrl = current.url !== DEFAULT_URL || current.source === "corrupt";
      writeStoredUrl(DEFAULT_URL);
      resetUpstreamState();
      const nextStored = {
        url: DEFAULT_URL,
        scheme: "http",
        values: { ...DEFAULTS },
        source: "default",
        note: `已恢复默认地址：${DEFAULT_URL}`,
      };
      const conn = await refreshUpstreamTools(DEFAULT_URL, PROBE_TIMEOUT_MS);
      const payload = buildStatePayload(nextStored, conn);
      return {
        result: {
          content: [{ type: "text", text: formatSummaryText(payload, `已恢复默认地址：${DEFAULT_URL}`) }],
          structuredContent: payload,
        },
        notifyListChanged: changedUrl || conn.changed,
      };
    } catch (err) {
      return {
        result: {
          isError: true,
          content: [{ type: "text", text: err instanceof Error ? err.message : String(err) }],
        },
        notifyListChanged: false,
      };
    }
  }

  // Forward to configured Unreal Editor Streamable HTTP MCP server
  const stored = readStoredConfig();
  try {
    const resp = await sendUpstreamRequest(
      stored.url,
      "tools/call",
      { name, arguments: args },
      CALL_TIMEOUT_MS
    );
    if (resp && resp.error) {
      return {
        result: {
          isError: true,
          content: [
            {
              type: "text",
              text: `Unreal MCP 返回错误 (${stored.url}): ${resp.error.message || JSON.stringify(resp.error)}`,
            },
          ],
        },
        notifyListChanged: false,
      };
    }
    return {
      result: (resp && resp.result) || { content: [] },
      notifyListChanged: false,
    };
  } catch (err) {
    resetUpstreamState();
    return {
      result: {
        isError: true,
        content: [
          {
            type: "text",
            text:
              `Unreal MCP 调用失败 (${stored.url}): ${err instanceof Error ? err.message : String(err)}\n` +
              "请确认目标 Unreal Editor 已启动并开启 Unreal MCP（默认端口 8000），或在左侧栏「Plugins → Unreal Editor 连接」中核对地址后重试。",
          },
        ],
      },
      notifyListChanged: false,
    };
  }
}

async function handleRequest(request) {
  const { id, method, params } = request;
  if (id === undefined || id === null) {
    // Notification: do not emit a JSON-RPC response
    return;
  }

  if (params !== undefined && (typeof params !== "object" || params === null || Array.isArray(params))) {
    sendJson({ jsonrpc: "2.0", id, error: { code: -32602, message: "Expected object params." } });
    return;
  }

  try {
    if (method === "initialize") {
      const requestedVersion =
        params && typeof params.protocolVersion === "string" && params.protocolVersion
          ? params.protocolVersion
          : PROTOCOL_VERSION;
      sendJson({
        jsonrpc: "2.0",
        id,
        result: {
          protocolVersion: requestedVersion,
          serverInfo: { name: "unreal-mcp", version: VERSION },
          capabilities: {
            tools: { listChanged: true },
            resources: {},
          },
        },
      });
      return;
    }

    if (method === "ping") {
      sendJson({ jsonrpc: "2.0", id, result: {} });
      return;
    }

    if (method === "resources/list") {
      sendJson({
        jsonrpc: "2.0",
        id,
        result: {
          resources: [
            {
              uri: SETTINGS_URI,
              name: "Unreal Editor 连接",
              description: "Interactive settings panel for configuring the Unreal Editor MCP IP, port, and URL path.",
              mimeType: "text/html;profile=mcp-app",
            },
          ],
        },
      });
      return;
    }

    if (method === "resources/read") {
      const uri = params && params.uri;
      if (uri !== SETTINGS_URI) {
        sendJson({ jsonrpc: "2.0", id, error: { code: -32002, message: `Unknown resource URI: ${uri}` } });
        return;
      }
      const html = fs.readFileSync(SETTINGS_HTML_PATH, "utf8");
      sendJson({
        jsonrpc: "2.0",
        id,
        result: {
          contents: [
            {
              uri: SETTINGS_URI,
              mimeType: "text/html;profile=mcp-app",
              text: html,
              _meta: { ui: { prefersBorder: false } },
            },
          ],
        },
      });
      return;
    }

    if (method === "tools/list") {
      const stored = readStoredConfig();
      const conn = await refreshUpstreamTools(stored.url, PROBE_TIMEOUT_MS);
      sendJson({
        jsonrpc: "2.0",
        id,
        result: {
          tools: [...LOCAL_TOOLS, ...conn.tools],
        },
      });
      return;
    }

    if (method === "tools/call") {
      const { result, notifyListChanged } = await handleToolCall(params);
      sendJson({ jsonrpc: "2.0", id, result });
      if (notifyListChanged) {
        sendNotification("notifications/tools/list_changed");
      }
      return;
    }

    sendJson({ jsonrpc: "2.0", id, error: { code: -32601, message: `Method not found: ${method}` } });
  } catch (err) {
    sendJson({
      jsonrpc: "2.0",
      id,
      error: { code: -32603, message: err instanceof Error ? err.message : String(err) },
    });
  }
}

function main() {
  const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
  let chain = Promise.resolve();

  rl.on("line", (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    chain = chain.then(async () => {
      let request;
      try {
        request = JSON.parse(trimmed);
      } catch {
        sendJson({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error." } });
        return;
      }
      if (!request || typeof request !== "object" || request.jsonrpc !== "2.0") {
        sendJson({
          jsonrpc: "2.0",
          id: request && request.id !== undefined ? request.id : null,
          error: { code: -32600, message: "Invalid Request." },
        });
        return;
      }
      await handleRequest(request);
    });
  });
}

main();
