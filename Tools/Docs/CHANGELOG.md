# antigravity-unreal-engine-skills 变更记录

按版本记录本仓库及可安装插件的实际修改与验证范围，最新版本置顶。

## 0.1.0 — 2026-11-30

- 初始化 `antigravity-unreal-engine-skills` 仓库（`main` 分支），建立根目录 `AGENTS.md`、双语初始首页 `README.md` / `README.zh-CN.md`、本变更记录 `Tools/Docs/CHANGELOG.md`、`.gitignore`（忽略 `/Tools/Docs/Plan/` 与 `__pycache__/`）以及 MIT `LICENSE`。
- 新增可安装插件骨架 `plugins/antigravity-unreal-engine-skills/`：包含符合 Antigravity 规范的 `plugin.json`、`mcp_config.json`（声明默认 Streamable HTTP 端点 `unreal-mcp`: `http://127.0.0.1:8000/mcp`）、`assets/logo.svg` 与随包 `LICENSE`。
- 静态检查：`plugin.json` 与 `mcp_config.json` 经 `python -m json.tool` 解析通过；`Tools/Docs/Plan/` 经 `git check-ignore` 确认已忽略。本次尚未移植技能、尚未安装到 `~/.gemini/config/plugins/`，也未连接 UE 编辑器。
