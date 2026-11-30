# Unreal Engine Skills for Antigravity

English | [简体中文](README.zh-CN.md)

An unofficial Antigravity plugin for operating a local Unreal Editor through Epic's Unreal MCP and looking up version-matched built-in workflows for **UE 5.8 and 5.9**.

Current version: **0.1.0** (initial repository scaffold and plugin manifest).

## Current status

This initial commit (`0.1.0`) sets up the repository documentation, MIT license, and the Antigravity plugin manifest under [`plugins/antigravity-unreal-engine-skills/`](plugins/antigravity-unreal-engine-skills/). The four Unreal skills (`unreal-mcp`, `unreal-engine-workflows`, `create-toolset`, `unreal-skill`) and offline workflow reader will be ported in `0.1.1`.

## Project layout

| Path | Purpose |
| --- | --- |
| [`plugins/antigravity-unreal-engine-skills/`](plugins/antigravity-unreal-engine-skills/) | Installable Antigravity plugin directory (`plugin.json`, `mcp_config.json`, `assets/logo.svg`, `LICENSE`). |
| [`AGENTS.md`](AGENTS.md) | Repository conventions, Antigravity format constraints, and verification tiers. |
| [`Tools/Docs/CHANGELOG.md`](Tools/Docs/CHANGELOG.md) | Versioned change history and verification records. |
| [`LICENSE`](LICENSE) | MIT license with Epic Games copyright notice. |

## License

This repository and plugin carry the MIT license with Epic Games' copyright notice ([`LICENSE`](LICENSE), [`plugins/antigravity-unreal-engine-skills/LICENSE`](plugins/antigravity-unreal-engine-skills/LICENSE)). This is an unofficial adaptation and is not affiliated with or endorsed by Epic Games.
