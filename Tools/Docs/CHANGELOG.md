# antigravity-unreal-engine-skills 变更记录

按版本记录本仓库及可安装插件的实际修改与验证范围，最新版本置顶。

## 0.1.2 — 2026-11-30

- 使用 `robocopy` 将插件安装至 `~/.gemini/config/plugins/antigravity-unreal-engine-skills/`，并核对全部 17 个文件的 SHA-256 哈希与源码一致。
- 通过 Antigravity Language Server `GetAllPlugins` 验证插件已加载且处于启用状态（`disabled: false`、`isGlobal: true`），发现全部 4 个技能（`create-toolset`、`unreal-engine-workflows`、`unreal-mcp`、`unreal-skill`）及命名空间化的 MCP 服务 `antigravity-unreal-engine-skills_unreal-mcp`（`originalServerName: unreal-mcp`，`serverUrl: http://127.0.0.1:8000/mcp`；另确认查询脚本应读取 `serverName` 字段而非 `name`）。
- 静态复检：`python -m unittest discover -s tests -v`（2 项测试）、`check_links.py` 全部通过；更新双语首页与随包 README 至 `0.1.2`。
- 未实测项：当前验证会话未出现 `unreal-mcp` MCP 工具，未启动或连接运行中的 UE 编辑器执行只读调用。

## 0.1.1 — 2026-11-30

- 从 `codex-unreal-engine-skills`（0.1.8）移植四个技能到 `plugins/antigravity-unreal-engine-skills/skills/`：`unreal-mcp`、`unreal-engine-workflows`、`create-toolset`、`unreal-skill`（含 UE 5.8/5.9 共用 21 项与 5.9 新增 57 项工作流清单及 Python 离线读取器）。
- 移除 Codex 专有文件：各技能下的 `agents/openai.yaml`、`settings_server.py`、`configure_endpoint.py` 及变空的 `unreal-mcp/scripts/` 目录。
- 改写 `unreal-mcp/SKILL.md`、`setup.md`、`operations.md`、`unreal-engine-workflows/SKILL.md`、`create-toolset/SKILL.md`、`unreal-skill/SKILL.md`、`canvas-assistant.md` 及 `engine_workflows.py` docstring，适配 Antigravity 的 `mcp_config.json`、全局附加端口配置与工具发现流程，保留上游 C++/Python 示例。
- 新增随包 `UPSTREAM.md`、精简版双语随包 `README.md` / `README.zh-CN.md` 与 `tests/test_engine_workflows.py`；完善仓库双语首页并同步版本至 `0.1.1`。
- 静态检查与测试：`python -m unittest discover -s tests -v`（2 项测试）、`engine_workflows.py --version 5.9 --show SequencerCameraSkill`、所有 JSON 解析、SKILL frontmatter、Markdown 相对链接/锚点检查及残留平台词筛查均通过。尚未执行本地插件安装、Antigravity 加载校验及 UE 编辑器实测。

## 0.1.0 — 2026-11-30

- 初始化 `antigravity-unreal-engine-skills` 仓库（`main` 分支），建立根目录 `AGENTS.md`、双语初始首页 `README.md` / `README.zh-CN.md`、本变更记录 `Tools/Docs/CHANGELOG.md`、`.gitignore`（忽略 `/Tools/Docs/Plan/` 与 `__pycache__/`）以及 MIT `LICENSE`。
- 新增可安装插件骨架 `plugins/antigravity-unreal-engine-skills/`：包含符合 Antigravity 规范的 `plugin.json`、`mcp_config.json`（声明默认 Streamable HTTP 端点 `unreal-mcp`: `http://127.0.0.1:8000/mcp`）、`assets/logo.svg` 与随包 `LICENSE`。
- 静态检查：`plugin.json` 与 `mcp_config.json` 经 `python -m json.tool` 解析通过；`Tools/Docs/Plan/` 经 `git check-ignore` 确认已忽略。本次尚未移植技能、尚未安装到 `~/.gemini/config/plugins/`，也未连接 UE 编辑器。
