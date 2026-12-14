# antigravity-unreal-engine-skills 变更记录

按版本记录本仓库及可安装插件的实际修改与验证范围，最新版本置顶。

## 0.1.11 — 2026-12-14

- 补充[编辑器 Python 指南](../../plugins/unreal-engine/skills/unreal-mcp/references/python-agents.md)。说明 `read_me`、符号查询、`execute_python` 的代码块、末尾表达式、日志和脚本内的异步工具调用。UE 5.9.0 实例没有暴露 Epic 文档提到的 `grep_stubs`，按实际工具列表选择。
- 更新 Python 工具集、Agent Skill 和测试示例。在 UE 5.8.4（CL 58902052）与 UE 5.9.0（CL 61469031）的临时空工程中验证注册和只读版本查询。记录 5.9.0 在无界面环境使用 `ToolCallTestCase` 时可能遇到的控制台变量错误。使用 `unittest.TestCase` 复测，两次 Commandlet 均以 0 退出。
- 9 项单元测试和桥接脚本语法检查通过。本地安装路径解析到新版插件，stdio 桥接服务按清单报告 0.1.11，并从 UE 5.9.0 读到 Python 工具集。未在客户端界面验收。

## 0.1.10 — 2026-12-14

- 按 UE 5.9.0（CL 61469031）更新工作流，新增 AnimGenOffline、Kimodo 与 Mutable，更新 MeshTerrain 指引和 Canvas 1.1.0 来源说明。控件动画优先使用 `EditorToolset`，兼容早期的 `WidgetAnimationToolset`。保留旧构建的 3 份 Wasm 指南。系列清单共 81 项，`--engine` 逐项标出缺失文件。读取器会拒绝与安装不一致的明确补丁版本。
- 离线逐项验证了 UE 5.8.4（CL 58902052）的 21 个来源和 UE 5.9.0（CL 61469031）的 78 个来源，分别读到 13 和 70 份文本。两边各有 8 个蓝图资产提示转到编辑器读取。5.9 缺少 3 份 Wasm 文件，5.8 拒绝所有 60 个 5.9 专有 ID。
- stdio 桥接的握手版本改为读取插件清单。Node 语法检查和 9 项单元测试通过，覆盖桥接版本、设置、工具名长度与工作流查询。
- 用隔离配置启动本版桥接服务，通过临时空工程串行调用 `ListSkills` 和 `GetSkills`。UE 5.8.4 列出 4 项并读回蓝图基础，UE 5.9.0 列出 47 项，读回三项新增技能、控件动画和 MeshTerrain 配置正文。复测两次 Commandlet 均正常退出。未重装全局插件或验收 Antigravity 界面。
- 双语首页同步说明系列清单和本地安装的区别，协作说明改为仓库内可直接执行的检查步骤。本次未编译 UE 或修改用户工程。

## 0.1.9 — 2026-12-06

- 共用技能改为点名或任务匹配时查阅。普通对话及恢复会话跳过技能加载，实际提交前仍核对仓库约定。

## 0.1.8 — 2026-11-30

- 仓库已公开推送到 GitHub（`https://github.com/liuli-zsl/antigravity-unreal-engine-skills`，`main` 与 `0.1.7` 提交 `8834c92` 对齐，GitHub 识别许可证为 MIT），据此补齐对外链接并去掉“尚未发布”的过时描述：
  - `plugins/unreal-engine/plugin.json` 新增 `homepage` 与 `repository`（Antigravity `plugin.json` schema 支持的字符串字段），让插件详情页可直达仓库。
  - 双语首页 `README.md` / `README.zh-CN.md`：安装步骤增加 `git clone` 与 `cd`，新增“Support / 支持与反馈”小节（GitHub Issues 入口），许可证小节改为“由 `liuli-zsl` 维护”，相关项目改为兄弟仓库 `codex-unreal-engine-skills`、`dsh-unreal-engine-skills` 的 GitHub 链接。
  - `AGENTS.md`：写明公开仓库地址与反馈入口，并将提交约定更新为远程 `origin` 已配置、仍仅在用户明确要求时 `git push`（含标签）。
  - 同步将 `plugin.json`、`scripts/unreal-mcp-server.mjs`、重新打包的 `assets/settings.html`、随包双语 README 与 `UPSTREAM.md` 升至 `0.1.8`。
- 实测与验收（`0.1.8`）：
  - 静态检查：`node --check`、`python -m unittest discover -s tests`（6 项通过）、`check_links.py` 全部通过。
  - 安装与宿主状态：`robocopy` 同步 `20` 个文件至 `~/.gemini/config/plugins/unreal-engine/`（SHA-256 全部一致）。`RefreshMcpServers` 后 `GetAllPlugins` 返回 `unreal-engine`（`version: 0.1.8`、`homepage` 与 `repository` 已生效、`isGlobal: true`、4 个技能）；`GetMcpServerStates` 实测 `unreal-engine_ue`（`serverInfo.version: 0.1.8`）处于 `MCP_SERVER_STATUS_READY`，在当前连接的 UE 5.8 会话下暴露 8 个工具、无 `disabledTools`、0 条非空 `toolErrors`。
- 发布说明：本版为面向 GitHub 的首个正式发布版本，包含 `0.1.0`–`0.1.7` 的累计改动；本地 `v0.1.7` 标签保留未移动，常规发布使用 `v0.1.8`。

## 0.1.7 — 2026-11-30

- 补齐运行中 **UE 5.8** 编辑器只读实测结果，并验证从 UE 5.9 切换到 UE 5.8 时在同一插件目录（`unreal-engine`）与同一自定义端口（`9999`）下无需重启 Antigravity 即可自动切换会话与工具目录：
  - `GetMcpServerStates`（UE 5.8）：`MCP_SERVER_STATUS_READY`，共 **8 个工具**（5 个本地 + 3 个 UE 5.8 上游：`list_toolsets`、`describe_toolset`、`call_tool`）、**0 个 `disabledTools`**、**0 条非空 `toolErrors`**。
  - `ue_status`：已连接 `http://127.0.0.1:9999/mcp`（发现 3 个上游工具）；`list_toolsets` 返回 **53 个工具集**；`describe_toolset` 串行获取 `EditorToolset.EditorAppToolset`、`editor_toolset.toolsets.scene.SceneTools` 与 `ToolsetRegistry.AgentSkillToolset` 完整 Schema；`call_tool` 返回 `/Temp/Untitled_1`（`SceneTools.get_current_level`）、`[]`（`EditorAppToolset.GetSelectedActors`）、20 个技能键（`AgentSkillToolset.ListSkills`，与离线 21 项目录对齐，仅缺未启用的 `ChaosClothAssetConversionSkill`），`AgentSkillToolset.GetSkills` 成功读回三类格式正文：Python（`BlueprintBasicsSkill`，1,822 字符）、蓝图 UAsset（`Skill_PCGGraphGeneration_C`，10,107 字符）与 C++ `/Script/`（`DataflowGraphEditingSkill`，151,821 字符，验证大返回值稳定传输）。
- 开源前许可与依赖合规梳理：
  - 新增 `plugins/unreal-engine/THIRD_PARTY_NOTICES.md`，完整收录 `assets/settings.html` 内联打包的全部 8 个前端 npm 依赖（`@modelcontextprotocol/ext-apps` 2.0.4、`@modelcontextprotocol/client` 2.4.0、`@modelcontextprotocol/core` 2.4.0、`eventsource` 3.0.7、`eventsource-parser` 3.1.1、`jose` 6.2.18、`pkce-challenge` 5.0.2、`zod` 4.6.7）的 Apache-2.0 / MIT 原文声明。
  - 同步将 `plugin.json`、`scripts/unreal-mcp-server.mjs` 与重新打包的 `assets/settings.html` 版本号升至 `0.1.7`，更新 `UPSTREAM.md`、`AGENTS.md`、随包双语 README 与仓库双语首页。
- 实测与验收（`0.1.7`）：
  - 静态检查：`node --check`、`python -m unittest discover -s tests -v`（6 项通过）、`check_links.py` 全部通过；`.gitignore` 对 `Tools/Docs/Plan/` 忽略有效且无被跟踪的本地路径或凭据。
  - 安装与宿主状态：已通过 `robocopy` 同步 `20` 个文件至 `~/.gemini/config/plugins/unreal-engine/`（SHA-256 全部一致）。`RefreshMcpServers` 后，`GetAllPlugins` 确认加载 `unreal-engine`（`version: 0.1.7`、`isGlobal: true`、4 个技能、服务 `unreal-engine_ue`）；`GetMcpServerStates` 实测 `unreal-engine_ue`（`serverInfo.version: 0.1.7`）处于 `MCP_SERVER_STATUS_READY`，在当前连接的 UE 5.8 会话下暴露 **8 个工具**（5 个本地 + 3 个 UE 5.8 上游）、**无 `disabledTools`**、**0 条非空 `toolErrors`**，且 `toolUiMeta.open_settings.entrypoints` 同时注册了 `MCP_APP_ENTRYPOINT_TYPE_AUX_PANE` 与 `MCP_APP_ENTRYPOINT_TYPE_GLOBAL`（`Unreal Editor 连接`）。

## 0.1.6 — 2026-11-30

- 将可安装插件源码目录重命名为 `plugins/unreal-engine/`（由 `plugins/antigravity-unreal-engine-skills/` 迁移），同步将全局安装目标目录统一为 `~/.gemini/config/plugins/unreal-engine/`（与 `plugin.json` 的 `"name": "unreal-engine"` 对齐），运行时 MCP 服务名缩短为 `unreal-engine_ue`（21 字符前缀 `mcp_unreal-engine_ue_`），同步更新 `unreal-mcp-server.mjs` 默认数据目录（`${PLUGIN_DATA}` 回退 `plugin_data/unreal-engine`）、`settings.html`、`tests/` 及全仓双语文档。
- 解决 `0.1.5` 连接 UE 5.9 时 4 个 26–32 字符顶层工具（`BuildAndRenderRepositionSequence`、`Remove3DAnnotationsFromSelection`、`SetShowAnnotationsInViewport`、`SetVisibleAnnotationGroups`）超过 64 字符上限的问题；并在 `test_mcp_server.py` 将这 4 个工具加入 64 字符回归测试。
- 实测与验收：
  - 静态检查：`node --check`、`python -m unittest discover -s tests -v`（6 项测试全部通过）、`check_links.py` 全部通过。
  - 安装与宿主状态：已迁移 `endpoint.json`（端口 `9999`）并复制 19 个文件至 `~/.gemini/config/plugins/unreal-engine/`（SHA-256 一致）。`GetAllPlugins` 确认加载 `unreal-engine`（`0.1.6`）；`GetMcpServerStates` 实测 `unreal-engine_ue` 处于 `MCP_SERVER_STATUS_READY`，包含 **75 个工具**（5 个本地 + 70 个 UE 5.9 工具）、**0 个 `disabledTools`**、**0 条非空 `toolErrors`**，`~/.gemini/antigravity/mcp/unreal-engine_ue/` 缓存 72 个 JSON。
  - UE 5.9 只读实测（`0.1.5` 在自定义端口 `9999` 执行，与 `0.1.6` 仅目录/前缀差异）：`ue_status` 发现 70 个工具；`list_toolsets` 返回 150 个工具集；`describe_toolsets` 与 `describe_tools` 返回完整 Schema；`GetCurrentLevel` 返回 `/Game/ThirdPerson/Lvl_ThirdPerson`；`GetSelectedActors` 返回 `[]`；`ListSkills` 返回 87 个注册键；`GetSkills` 读取 Python（`BlueprintBasicsSkill`，3,159 字符）、蓝图 UAsset（`Skill_PCGGraphGeneration_C`，10,114 字符）与 Markdown（`/Skills/Engine/unreal-log-triage`，5,499 字符）正文。UE 5.8 编辑器只读调用仍待实测。

## 0.1.5 — 2026-11-30

- 修复 `0.1.4` 中插件 MCP 工具全名超过 Antigravity 64 字符上限（`^[a-zA-Z0-9_-]{1,64}$`）导致所有工具与 MCP App 界面入口被自动禁用的问题：
  - 将 `plugin.json` 的 `"name"` 改为 `"unreal-engine"`（版本升至 `0.1.5`），将 `mcp_config.json` 的服务键从 `"unreal-mcp"` 缩短为 `"ue"`（运行时按安装目录名命名空间为 `antigravity-unreal-engine-skills_ue`）。
  - 将 5 个本地工具精简为 `open_settings`、`ue_status`、`save_settings`、`reset_settings`、`check_connection`，同步重新打包 `assets/settings.html` 与更新 `scripts/unreal-mcp-server.mjs`，使全部本地工具及 UE 5.8/5.9 核心发现工具的全名均保持在 64 字符以内（如 `mcp_antigravity-unreal-engine-skills_ue_open_settings` 为 53 字符，`describe_toolsets` 为 57 字符）。
- 新增单元测试 `test_antigravity_tool_name_length_limit`，同时校验以 `plugin.json` `name` 与安装目录名作为前缀的 64 字符上限；更新技能文档、`UPSTREAM.md`、`AGENTS.md` 与双语首页。
- 实测与验收：`node --check`、`python -m unittest discover -s tests -v`（6 项通过）、`check_links.py` 通过；`robocopy` 同步至 `~/.gemini/config/plugins/antigravity-unreal-engine-skills/`（19 个文件 SHA-256 一致）。通过 `GetMcpServerStates` 实测确认 `antigravity-unreal-engine-skills_ue` 状态为 `MCP_SERVER_STATUS_READY`、`toolErrors` 全为空字符串、无 `disabledTools`、已生成 `open_settings.json` / `ue_status.json`，且 `toolUiMeta.open_settings.entrypoints` 同时注册了 `AUX_PANE` 与 `GLOBAL` 入口。

## 0.1.4 — 2026-11-30

- 将 `unreal-mcp` 从 `0.1.3` 的无默认值 `variables` 弹窗切换为 **Antigravity 原生 MCP App 图形设置面板 + 零依赖 Node.js stdio 桥接服务**：
  - 新增单文件交互视图 `plugins/antigravity-unreal-engine-skills/assets/settings.html`（内联打包 MIT 许可的 `@modelcontextprotocol/ext-apps` 2.0.4），**预填默认值 `127.0.0.1`、`8000`、`/mcp`**，支持适配亮/暗主题、展示当前生效 URL 与实时连接状态，并提供 **保存地址**、**恢复默认值** 与 **检测连接 / 刷新工具** 按钮。
  - 新增 `plugins/antigravity-unreal-engine-skills/scripts/unreal-mcp-server.mjs`，由 `mcp_config.json` 通过 Antigravity 内置 `node` 启动；开箱默认连接 `http://127.0.0.1:8000/mcp`（插件无需先填弹窗即可启用），将自定义地址持久化至 `${PLUGIN_DATA}/endpoint.json`（写入前备份 `endpoint.json.bak`），校验 IPv4/IPv6/主机名、1–65535 整数端口与 `/` 开头路径，保留已有 `https` 协议，并在修改后刷新上游 UE 工具目录与发送 `notifications/tools/list_changed`。
  - 暴露 `open_unreal_settings`（注册 `aux_pane` 与 `global` 两个 UI 入口 **Unreal Editor 连接**）、`unreal_mcp_status`（供编辑器后启动时刷新工具目录）以及三个 `app`-only 工具（`unreal_mcp_save_settings`、`unreal_mcp_reset_settings`、`unreal_mcp_check_connection`），其余工具请求通过 Streamable HTTP（支持 JSON 与 SSE）转发至目标 Unreal Editor。
- 更新 `plugin.json`（升至 `0.1.4`，首条推荐提示改为打开连接设置面板）、`skills/unreal-mcp/SKILL.md`、`setup.md`、`operations.md`、`UPSTREAM.md`、随包双语 README、根目录 `AGENTS.md` 与双语首页。
- 新增 `tests/test_mcp_server.py` 端到端回归测试，覆盖默认值、UI 资源读取、跨进程持久化、备份、IPv6/HTTPS、非法输入拒绝、一键恢复默认值及本地模拟 UE Streamable HTTP（JSON 与 SSE）转发。
- 静态、安装与宿主校验：`node --check scripts/unreal-mcp-server.mjs`、`python -m unittest discover -s tests -v`（5 项测试全部通过）、`check_links.py` 与残留平台词检查通过；`robocopy` 同步至 `~/.gemini/config/plugins/antigravity-unreal-engine-skills/`（19 个文件 SHA-256 与源码一致），`RefreshMcpServers` 成功，`GetAllPlugins` 返回版本 `0.1.4` 已启用并加载 4 个技能与 stdio 桥接服务。桌面端界面点击及连接真实 UE 编辑器尚待交互实测。

## 0.1.3 — 2026-11-30

- 将 `plugins/antigravity-unreal-engine-skills/mcp_config.json` 中的 `unreal-mcp` 端点改用 Antigravity 原生 `variables` 机制（`http://${UE_MCP_HOST}:${UE_MCP_PORT}${UE_MCP_PATH}`），声明 **IP / 主机名**（`UE_MCP_HOST`）、**端口号**（`UE_MCP_PORT`）、**URL 路径**（`UE_MCP_PATH`）三项，支持在插件详情页 **MCP → Configure**（及 CLI `/plugin`）界面中直接填写和修改地址，保存后自动重连且插件升级不丢失。
- 同步更新 `skills/unreal-mcp/SKILL.md`、`skills/unreal-mcp/references/setup.md`、`UPSTREAM.md`、随包双语 README、根目录 `AGENTS.md` 及双语首页（版本升至 `0.1.3`），明确首次启用需填写三项变量，多编辑器并行或 HTTPS 端点继续使用全局 `~/.gemini/config/mcp_config.json` 不同名条目。
- 静态与单元检查：`plugin.json` 与 `mcp_config.json` 解析通过、`python -m unittest discover -s tests -v`（2 项测试）通过、`check_links.py`（相对链接、锚点、JSON、SKILL frontmatter）与残留平台词筛查通过。
- 全局安装与宿主加载：已通过 `robocopy` 同步至 `~/.gemini/config/plugins/antigravity-unreal-engine-skills/`，17 个文件 SHA-256 与源码一致。`GetAllPlugins` 返回版本 `0.1.3`，完整识别 4 个技能及 `antigravity-unreal-engine-skills_unreal-mcp` 下的 3 项 `variables`（因尚未在界面填写初始变量，当前状态为待配置的 `disabled: true`）。尚未进行界面弹窗点击与 UE 编辑器实测。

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
