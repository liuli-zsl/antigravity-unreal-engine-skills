# Upstream and adaptation

Origin chain:
1. [EpicGames/unreal-engine-skills-for-claude-code-plugin](https://github.com/EpicGames/unreal-engine-skills-for-claude-code-plugin) — upstream 3.1.2 (`0e27bde2b55c5d3f6948532f4296aaa3654d8f4b`) and reviewed 3.1.1 (`a6aa73ada02a9fb1f5415bec491f9942c519b297`).
2. `codex-unreal-engine-skills` 0.1.8 — Codex adaptation of Epic's skills plus the versioned `unreal-engine-workflows` lookup for UE 5.8 and 5.9.
3. `antigravity-unreal-engine-skills` 0.1.1–0.1.8 (2026-11-30) — this Antigravity adaptation (plugin directory & manifest `name`: `unreal-engine`).

This is an unofficial local adaptation, not an official Epic Games or Google Antigravity distribution.
The upstream MIT license is preserved verbatim in `LICENSE`. The original C++ and Python fenced examples in `create-toolset` and `unreal-skill` are retained. The plugin icon `assets/logo.svg` is adapted from `dsh-unreal-engine-skills` (MIT). The interactive settings view `assets/settings.html` bundles `@modelcontextprotocol/ext-apps` (2.0.4) and its runtime dependencies (`@modelcontextprotocol/client`, `@modelcontextprotocol/core`, `eventsource`, `eventsource-parser`, `jose`, `pkce-challenge`, `zod`), whose full Apache-2.0 and MIT notices are in [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md).

## Changes for Antigravity

- Replaced the Codex plugin manifest and `.agents/plugins/marketplace.json` with an Antigravity `plugin.json` using only supported top-level fields (`$schema`, `name`, `displayName`, `description`, `version`, `author`, `logo`, `suggestedPrompts`). From `0.1.5`–`0.1.6`, both `plugin.json` `"name"` and the installable directory are `unreal-engine`, and `mcp_config.json` uses server key `"ue"` (runtime server name `unreal-engine_ue`, 21-character prefix `mcp_unreal-engine_ue_`) with short local tool names (`open_settings`, `ue_status`, `save_settings`, `reset_settings`, `check_connection`) so all local and UE 5.8/5.9 tool names remain within Antigravity's 64-character `^[a-zA-Z0-9_-]{1,64}$` limit.
- Replaced Codex's `mcp.json` and `openai/settings` local stdio settings service (`settings_server.py`, `configure_endpoint.py`) and per-skill `agents/openai.yaml` metadata with Antigravity's native `mcp_config.json`. From `0.1.4`, `mcpServers.ue` runs a zero-dependency Node.js stdio bridge (`scripts/unreal-mcp-server.mjs`) that defaults out-of-the-box to `http://127.0.0.1:8000/mcp`, exposes the pre-filled **Unreal Editor 连接** MCP App panel (`assets/settings.html` via `ui://unreal-mcp/settings.html` on `open_settings`), persists custom endpoints under `${PLUGIN_DATA}/endpoint.json` (with `endpoint.json.bak` backup), and forwards tool discovery and `tools/call` to Unreal Editor over Streamable HTTP.
- Updated skill, setup, and operations guidance to use Antigravity's MCP discovery, the **Unreal Editor 连接** MCP App panel for single-editor endpoint settings, global `~/.gemini/config/mcp_config.json` (or **Additional Options (...) > MCP Servers**) for multiple concurrent editors, and offline workflow lookup from the installed skill directory.
- Kept task-scoped guidance only (no SessionStart hook, no always-on `rules/AGENTS.md`, and no bundled build/test/cook runner).

## Built-in workflows in 0.1.8

The three client entries `unreal-mcp`, `create-toolset`, and `unreal-skill` adapt Epic's MIT-licensed repository above. The [versioned workflow lookup](skills/unreal-engine-workflows/SKILL.md), its Python reader, and its catalog summaries come from `codex-unreal-engine-skills` 0.1.8.

The [shared catalog](skills/unreal-engine-workflows/references/shared.csv) was checked in upstream adaptation against UE 5.8.4 (CL 58902052) and 5.9.0 (CL 60738873), and the [5.9 additions](skills/unreal-engine-workflows/references/ue5.9.csv) against UE 5.9.0. Each entry identifies its provider and an exact path under that installation's `Engine/`. The catalog counts each workflow once (PCG graph generation includes its native parent, and the 11 C++ readers for PCG Markdown represent the same 11 documents).

The [Canvas integration notes](skills/unreal-engine-workflows/references/canvas-assistant.md) cover the bundled Canvas 0.24.0 authoring skill and Assistant registry access. The public plugin distributes original guidance and source locators. Epic's engine files, Blueprint assets, and Canvas service package stay in the user's installation under the applicable [Unreal Engine terms](https://www.unrealengine.com/en-US/eula/unreal).

## UE 5.9 catalog update (2026-12-14)

The [5.9 catalog](skills/unreal-engine-workflows/references/ue5.9.csv) combines builds. CL 61469031 adds AnimGenOffline, Kimodo and Mutable to the coverage recorded for CL 60738873. Widget animation moved to EditorToolset. The reader also recognizes the older WidgetAnimationToolset path. The three Wasm guides were present in the earlier installation and absent in the later one. The two catalogs now cover 81 distinct topics across UE 5.9 installations, including the 21 shared with UE 5.8. Only original summaries and relative paths are bundled.
