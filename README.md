# Unreal Engine Skills for Antigravity

English | [简体中文](README.zh-CN.md)

Use a local Antigravity session to operate Unreal Editor through MCP, read version-matched built-in workflows for your project, or author toolsets and Unreal Agent Skills. This unofficial plugin adapts [Epic's Claude Code skills](https://github.com/EpicGames/unreal-engine-skills-for-claude-code-plugin) and brings versioned UE workflow lookup into Antigravity.

Version **0.1.5** supports **UE 5.8 and 5.9** in one plugin. Its three upstream-derived skills incorporate Epic's **3.1.2** update.

## Install

Requires Antigravity (uses Antigravity's built-in `node` runtime for the MCP bridge) and Python 3 (`python`) for the offline workflow reader. From the repository root on Windows (PowerShell), copy the installable plugin directory into your global Antigravity plugins folder:

```powershell
robocopy plugins\antigravity-unreal-engine-skills "$env:USERPROFILE\.gemini\config\plugins\antigravity-unreal-engine-skills" /MIR /XD __pycache__
```

`robocopy` exit codes below `8` indicate success.

The bundled `ue` bridge (`scripts/unreal-mcp-server.mjs`, runtime server name `antigravity-unreal-engine-skills_ue`) connects out-of-the-box to `http://127.0.0.1:8000/mcp` with no mandatory setup form before enabling.

## Editor setup and first verification

1. Open the target project in Unreal Editor, enable **Unreal MCP** (`ModelContextProtocol`) and **All Toolsets** (or the individual toolsets you need), and restart the editor if prompted.
2. Confirm the MCP server is listening (UE 5.8 defaults auto-start to off; UE 5.9 Preview defaults to on). To start it manually for the current session on port `8000`, run `ModelContextProtocol.StartServer 8000` in the editor console (`~`). See [setup.md](plugins/antigravity-unreal-engine-skills/skills/unreal-mcp/references/setup.md).
3. In an Antigravity chat on the same host, ask: **"Read the currently selected level actors using Unreal MCP without modifying the project."** A successful response returning an empty list means no actors are selected. (If the editor started after Antigravity initialized, ask the agent to run `ue_status` or click **检测连接 / 刷新工具** in the settings panel.)

When connected, use the tool catalog advertised by the running editor: UE 5.8 exposes `describe_toolset`, while UE 5.9 Preview exposes `describe_toolsets` and `describe_tools`. With multiple editors open, assign distinct ports and verify the active project instance. See [`unreal-mcp`](plugins/antigravity-unreal-engine-skills/skills/unreal-mcp/SKILL.md) and [operations.md](plugins/antigravity-unreal-engine-skills/skills/unreal-mcp/references/operations.md).

## Configure endpoint and multiple editors

The plugin's [`mcp_config.json`](plugins/antigravity-unreal-engine-skills/mcp_config.json) launches a zero-dependency Node.js stdio bridge that exposes an interactive **Unreal Editor 连接** MCP App panel (`assets/settings.html`) with **pre-filled defaults** (`127.0.0.1`, `8000`, `/mcp`):

1. Open the **Unreal Editor 连接** panel via any of three entrypoints:
   - Left sidebar **Plugins → Unreal Editor 连接**
   - Conversation side pane **`+` → Unreal Editor 连接**
   - Clicking the first starter prompt on the plugin page (or asking the agent to run `open_settings`)
2. Edit **IP / 主机名** (IPv4, IPv6, or hostname), **端口号** (`1`–`65535`), or **URL 路径** (starting with `/`) and click **保存地址 / Save**; click **恢复默认值 / Restore Defaults** to restore `http://127.0.0.1:8000/mcp`; click **检测连接 / 刷新工具** to probe the editor and refresh forwarded tools.
3. Saved custom endpoints persist in `${PLUGIN_DATA}/endpoint.json` (with `endpoint.json.bak` backup), preserve an existing `https` scheme on ordinary edits, and survive plugin reinstalls and upgrades.

Only when connecting to multiple concurrently running editors at once:

1. Open **Additional Options (...) > MCP Servers** in Antigravity, or add a differently named Streamable HTTP entry in global `~/.gemini/config/mcp_config.json`:

```json
{
  "mcpServers": {
    "unreal-mcp-8001": {
      "url": "http://127.0.0.1:8001/mcp"
    }
  }
}
```

2. Do **not** define another global server named `ue` or `antigravity-unreal-engine-skills_ue` (server names are global across user config and plugins).
3. Do **not** rely on editing the installed copy at `~/.gemini/config/plugins/antigravity-unreal-engine-skills/mcp_config.json`, as reinstalling or updating the plugin overwrites it.
4. Agents must only modify global `~/.gemini/config/mcp_config.json` when you explicitly ask them to.

## Skills by source and engine version

One installation covers both engine series. Three skills adapt Epic's MIT-licensed plugin, and [`unreal-engine-workflows`](plugins/antigravity-unreal-engine-skills/skills/unreal-engine-workflows/SKILL.md) adds offline and online lookup for engine-bundled workflows.

| Origin and workflow | UE 5.8 | UE 5.9 |
| --- | --- | --- |
| Epic GitHub · `unreal-mcp` (operate editor), `create-toolset` (author MCP tools), `unreal-skill` (author engine skills) | All three. Use class/asset formats for engine skills. | All three. Engine-side Markdown skills are also supported. |
| UE · editor foundations and Niagara | Blueprints, outdoor lighting, materials, skill authoring. Niagara fundamentals, Blueprint interaction, cleanup, custom HLSL, level placement, optimization and renderers. | Same 11 topics. |
| UE · Dataflow, Chaos Cloth and PCG assets | Dataflow graph editing and cloth conversion. PCG graph generation, instant level operations, asset lineups, Biome Core setup and diagnosis, mesh instancing, mesh partition and shape grammar. | Same 10 topics. |
| UE · additional editor and UI workflows | — | Actor placement, asset diff, source control, UMG basics, focus navigation, Editor Utility Widgets, runtime UI diagnosis, MVVM binding, Slate input, widget animation and widget documentation. |
| UE · Sequencer, audio, rendering and deformation | — | Sequencer core, bindings, camera, Control Rig, animation tools, gameplay, Director Blueprint, import/export and keyframing. Animation Mixer, MetaSound fundamentals, pages, performance, presets, recipes, trigger topology and workflow selection. Movie Render Graph and Queue, Scene Capture diagnostics, ML Deformer and Texture Graph. |
| UE · engine and platform Markdown | — | Build diagnosis, headless runs, log triage, build trimming and its six guides (measure, code, content, shaders, delivery, validate). Wasm deployment, performance and texture sets. |
| UE · PCG Markdown | — | PCG overview, debug, manual edits, performance, low-end devices, runtime setup and validation, including Landscape and MeshTerrain variants. |
| UE 5.9 host integrations | — | Canvas extension authoring (`unrealcanvas-extension-author`) and canvas-scoped skills depend on Canvas capabilities. Unreal Assistant uses the shared editor registry. [Host details](plugins/antigravity-unreal-engine-skills/skills/unreal-engine-workflows/references/canvas-assistant.md) |

**Complete lists** · [21 shared built-in workflows](plugins/antigravity-unreal-engine-skills/skills/unreal-engine-workflows/references/shared.csv) · [57 additional built-in workflows for 5.9](plugins/antigravity-unreal-engine-skills/skills/unreal-engine-workflows/references/ue5.9.csv). UE 5.9 has 78 distinct catalog entries.

### Offline workflow lookup

Run [`engine_workflows.py`](plugins/antigravity-unreal-engine-skills/skills/unreal-engine-workflows/scripts/engine_workflows.py) directly with Python 3:

```sh
python plugins/antigravity-unreal-engine-skills/skills/unreal-engine-workflows/scripts/engine_workflows.py --version 5.8
python plugins/antigravity-unreal-engine-skills/skills/unreal-engine-workflows/scripts/engine_workflows.py --version 5.9 --show SequencerCameraSkill
python plugins/antigravity-unreal-engine-skills/skills/unreal-engine-workflows/scripts/engine_workflows.py --engine "<target engine root>" --show BlueprintBasicsSkill --source
```

## Security and authorization

The MCP connection can grant an agent broad live access to a running editor, including `ProgrammaticToolset.execute_tool_script` (arbitrary Python inside the editor process). Commit or shelve project changes before long MCP sessions and review diffs afterwards. See Epic's [security section](https://github.com/EpicGames/unreal-engine-skills-for-claude-code-plugin#security).

Compilation, Live Coding, and scripts that trigger compilation require explicit user authorization.

## Verification

| Scope | Result |
| --- | --- |
| Static checks & unit tests (`0.1.5`) | Passed: `node --check scripts/unreal-mcp-server.mjs`, `python -m unittest discover -s tests -v` (`6` tests including the 64-character `^[a-zA-Z0-9_-]{1,64}$` tool-name limit check), `check_links.py`, and residual platform term check. |
| Plugin installation & host loading (`0.1.5`) | Installed to `~/.gemini/config/plugins/antigravity-unreal-engine-skills/` (`19` files, SHA-256 identical to source). `GetMcpServerStates` reported `antigravity-unreal-engine-skills_ue` at `MCP_SERVER_STATUS_READY` (`version: 0.1.5`) with empty `toolErrors`, no `disabledTools`, `open_settings.json` / `ue_status.json` cached, and `toolUiMeta.open_settings.entrypoints` exposing both `AUX_PANE` and `GLOBAL` (**Unreal Editor 连接**). |
| Live UE editor read-only call & UI click-through | Unverified: UI rendering/button clicks and live Unreal Editor MCP tool calls remain to be verified interactively in the app. |

See [Tools/Docs/CHANGELOG.md](Tools/Docs/CHANGELOG.md) for per-version verification details.

## Project layout

| Path | Purpose |
| --- | --- |
| [`plugins/antigravity-unreal-engine-skills/`](plugins/antigravity-unreal-engine-skills/) | Installable plugin root (`plugin.json`, `mcp_config.json`, `scripts/unreal-mcp-server.mjs`, `assets/settings.html`, `skills/`, `UPSTREAM.md`, `LICENSE`, `assets/logo.svg`). |
| [`tests/`](tests/) | Unit tests for the offline workflow reader (`test_engine_workflows.py`) and MCP bridge/settings server (`test_mcp_server.py`). |
| [`AGENTS.md`](AGENTS.md) | Maintenance conventions, Antigravity constraints, and verification tiers. |
| [`Tools/Docs/CHANGELOG.md`](Tools/Docs/CHANGELOG.md) | Versioned change history and verification records. |

## Development and tests

Run the unit tests locally without triggering any UE build:

```sh
python -m unittest discover -s tests -v
```

## Related projects

- [EpicGames/unreal-engine-skills-for-claude-code-plugin](https://github.com/EpicGames/unreal-engine-skills-for-claude-code-plugin) — upstream MIT-licensed Claude Code plugin.
- `codex-unreal-engine-skills` (0.1.8) — sibling Codex adaptation from which the four skills and workflow reader were ported.
- `dsh-unreal-engine-skills` (1.2.0) — sibling DeepSeek Harness bundle referenced for security notes and `logo.svg`.

## License

Maintained locally by `liuli-zsl` (not yet published to a remote repository). This repository and installable plugin carry the MIT license with Epic Games' copyright notice ([`LICENSE`](LICENSE), [`plugins/antigravity-unreal-engine-skills/LICENSE`](plugins/antigravity-unreal-engine-skills/LICENSE), [`UPSTREAM.md`](plugins/antigravity-unreal-engine-skills/UPSTREAM.md)). This is an unofficial adaptation and is not affiliated with or endorsed by Epic Games.
