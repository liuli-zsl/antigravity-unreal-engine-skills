# Unreal Engine Skills for Antigravity

English | [简体中文](README.zh-CN.md)

Current version: **0.1.11**. Unofficial Antigravity adaptation of Epic Games' Unreal Engine Skills (3.1.2) and version-matched built-in workflows for **UE 5.8 and 5.9**.

[Run editor Python with AI agents](skills/unreal-mcp/references/python-agents.md). Check the engine version with a read-only script, then choose the matching toolset registration and test workflow.

## Quick start

1. Ensure this directory is installed at `~/.gemini/config/plugins/unreal-engine/`.
2. The bundled `ue` bridge (`unreal-engine_ue`) defaults out-of-the-box to `http://127.0.0.1:8000/mcp`. To inspect or change the IP, port, or URL path (pre-filled with `127.0.0.1`, `8000`, `/mcp`), open **Plugins → Unreal Editor 连接** in the left sidebar, **`+` → Unreal Editor 连接** in the side pane, or click the first starter prompt on this page (which invokes `open_settings`).
3. Open your project in Unreal Editor, enable **Unreal MCP** (`ModelContextProtocol`) and **All Toolsets** (or the toolsets you need), and confirm the MCP server is listening.
4. In Antigravity, ask: **"Read the currently selected level actors using Unreal MCP without modifying the project."** An empty list is a valid response when nothing is selected.

For multiple concurrent editors or offline workflow lookup, see [setup.md](skills/unreal-mcp/references/setup.md), [operations.md](skills/unreal-mcp/references/operations.md), and [unreal-engine-workflows](skills/unreal-engine-workflows/SKILL.md).

## Contents

- Manifest, bridge & UI: [`plugin.json`](plugin.json) · [`mcp_config.json`](mcp_config.json) · [`scripts/unreal-mcp-server.mjs`](scripts/unreal-mcp-server.mjs) · [`assets/settings.html`](assets/settings.html)
- Skills: [`unreal-mcp`](skills/unreal-mcp/SKILL.md) · [`unreal-engine-workflows`](skills/unreal-engine-workflows/SKILL.md) · [`create-toolset`](skills/create-toolset/SKILL.md) · [`unreal-skill`](skills/unreal-skill/SKILL.md)
- Provenance & license: [`UPSTREAM.md`](UPSTREAM.md) · [`LICENSE`](LICENSE) · [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md)
