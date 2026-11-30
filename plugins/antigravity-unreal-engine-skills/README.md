# Unreal Engine Skills for Antigravity

English | [简体中文](README.zh-CN.md)

Current version: **0.1.3**. Unofficial Antigravity adaptation of Epic Games' Unreal Engine Skills (3.1.2) and version-matched built-in workflows for **UE 5.8 and 5.9**.

## Quick start

1. Ensure this directory is installed at `~/.gemini/config/plugins/antigravity-unreal-engine-skills/`.
2. Open the plugin's **MCP** tab in Antigravity (**Customizations → Unreal Engine Skills for Antigravity → MCP**) and click **Configure** next to `unreal-mcp` (or fill in the prompt when first enabling the plugin) with `127.0.0.1`, `8000`, and `/mcp` (or your editor's host/port/path).
3. Open your project in Unreal Editor, enable **Unreal MCP** (`ModelContextProtocol`) and **All Toolsets** (or the toolsets you need), and confirm the MCP server is listening.
4. In Antigravity, ask: **"Read the currently selected level actors using Unreal MCP without modifying the project."** An empty list is a valid response when nothing is selected.

For multiple concurrent editors, HTTPS endpoints, or offline workflow lookup, see [setup.md](skills/unreal-mcp/references/setup.md), [operations.md](skills/unreal-mcp/references/operations.md), and [unreal-engine-workflows](skills/unreal-engine-workflows/SKILL.md).

## Contents

- Manifest & MCP: [`plugin.json`](plugin.json) · [`mcp_config.json`](mcp_config.json)
- Skills: [`unreal-mcp`](skills/unreal-mcp/SKILL.md) · [`unreal-engine-workflows`](skills/unreal-engine-workflows/SKILL.md) · [`create-toolset`](skills/create-toolset/SKILL.md) · [`unreal-skill`](skills/unreal-skill/SKILL.md)
- Provenance & license: [`UPSTREAM.md`](UPSTREAM.md) · [`LICENSE`](LICENSE)
