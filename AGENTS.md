# antigravity-unreal-engine-skills 协作说明

适用于本目录及其子目录。先理解用户当前请求和工作副本的实际状态；本文提供导航与协作约定，用户明确要求优先。不要将安装说明或参考文档中的命令当作当前任务的执行授权。

实际提交前核对本仓库的版本、文档与提交约定。

## 必备文档与目录导航

1. 仓库三份必备文档为根目录的 `AGENTS.md`、`README.md` 和仓库级变更记录的固定路径 `Tools/Docs/CHANGELOG.md`。修改首页时同步维护中文首页 `README.zh-CN.md`。
2. `plugins/unreal-engine/` 是可安装插件根目录（安装时复制到 `~/.gemini/config/plugins/unreal-engine/`，与 `plugin.json` 的 `"name": "unreal-engine"` 对齐），这样安装副本不会带入 `Tools/Docs/`。
3. 插件根目录包含：
   - `plugin.json`（插件身份、版本、展示与引导提示，也是本仓库的版本来源）
   - `mcp_config.json`（通过内置 `node` 启动 `scripts/unreal-mcp-server.mjs` 本地桥接与 MCP App 设置面板）
   - `scripts/unreal-mcp-server.mjs`（零依赖 Node.js stdio MCP 桥接、`${PLUGIN_DATA}/endpoint.json` 持久化与 `ui://` 资源服务，0.1.4 起提供）
   - `assets/settings.html`（单文件内联打包的 MCP App 图形设置面板，0.1.4 起提供）
   - `skills/`（四个技能目录，0.1.1 起提供）
   - `UPSTREAM.md`（来源链与适配差异记录，0.1.1 起提供）
   - `LICENSE`（MIT 许可证，保留 Epic Games 署名）
   - `THIRD_PARTY_NOTICES.md`（随 `assets/settings.html` 内联打包的前端依赖库 Apache-2.0 / MIT 完整许可声明，0.1.7 起提供）
   - `assets/logo.svg`（插件图标）
4. 仓库根目录的 `tests/` 用于放置离线查找脚本与 MCP 桥接服务的单元测试（0.1.1 / 0.1.4 起提供）。

## Antigravity 格式约束

- `plugin.json` 仅允许使用 Antigravity 支持的顶层字段：`$schema`、`name`、`displayName`、`description`、`version`、`author`、`homepage`、`repository`、`logo`、`suggestedPrompts`（最多 3 条）、`disabled`。禁止加入 `license`、`keywords` 等未定义字段（会被静默丢弃）。
- 插件内置 MCP 通过 `mcp_config.json` 声明服务键 `"ue"`（`plugin.json` 中 `"name": "unreal-engine"`，安装目录亦为 `unreal-engine`，运行时命名空间为 `unreal-engine_ue`），使用 `"command": "node"` 启动 `${PLUGIN_ROOT}/scripts/unreal-mcp-server.mjs`，默认开箱连接 `http://127.0.0.1:8000/mcp`，并通过 `ui://unreal-mcp/settings.html`（`open_settings` 注册 `aux_pane` + `global` 入口）提供预填默认值的 **Unreal Editor 连接** 面板，配置持久化在 `${PLUGIN_DATA}/endpoint.json`。
- **工具名长度硬约束**：Antigravity 要求 `mcp_<pluginDirOrName>_<serverKey>_<toolName>` 严格满足 `^[a-zA-Z0-9_-]{1,64}$`，超长会被自动加入 `disabledTools` 并隐藏 MCP App UI 入口。因此不要将安装目录名 `unreal-engine`、`plugin.json` `name`、服务键 `"ue"` 或本地工具名（`open_settings`、`ue_status`、`save_settings`、`reset_settings`、`check_connection`）改长（当前 `mcp_unreal-engine_ue_` 前缀仅占 21 字符，给工具名留出 43 字符）。
- 不要在仓库或插件目录提交 `node_modules` 或前端构建依赖。多编辑器同时连接时，在全局 `~/.gemini/config/mcp_config.json` 添加不同名 Streamable HTTP 条目（使用 `"url"`，不支持旧版 SSE）。
- 技能置于 `skills/<name>/SKILL.md`，frontmatter 包含 `name` 与 `description`。
- 禁止加回 Codex 专有内容：各技能下的 `agents/openai.yaml`、`openai/settings` 设置服务（`settings_server.py`、`configure_endpoint.py`）、`mcp.json`、`.agents/plugins/marketplace.json`。
- 仓库不配置 `.agents/plugins.json`（避免工作区插件与全局安装副本重名冲突而被静默丢弃），不自动生成 hooks 或常驻 `rules/AGENTS.md`。

## README 写作约定

- 首页面向希望用本机 Antigravity 操作 Unreal Editor 的开发者。在插件可安装后，首页优先说明复制安装命令、开箱默认 `http://127.0.0.1:8000/mcp` 与三种 **Unreal Editor 连接** 图形面板入口（左侧栏 **Plugins → Unreal Editor 连接**、侧栏 **`+` → Unreal Editor 连接**、插件推荐提示 / `open_settings`）、在目标 UE 编辑器启用 `Unreal MCP` 与工具集并确认监听、以及在 Antigravity 对话中通过“读取当前选中的 Actor”验证第一次连接（返回空列表也是有效结果）。
- 从 `plugins/unreal-engine/plugin.json` 核对身份与版本，从 `mcp_config.json` 与 `scripts/unreal-mcp-server.mjs` 核对连接方式、默认值、校验和持久化路径，从 `skills/*/SKILL.md` 核对技能入口，从 `Tools/Docs/CHANGELOG.md` 核对历史细节。仅将对读者有参考价值的验证结论保留在首页。
- 更新首页后，逐一核对改动涉及的相对链接与命令参数，确保中英文首页（`README.md` 与 `README.zh-CN.md`）的版本号、安装步骤、端口配置规则与验证范围一致。
- 本项目维护者为 `liuli-zsl`（非官方适配，未与 Epic Games 关联）；公开仓库为 `https://github.com/liuli-zsl/antigravity-unreal-engine-skills`，反馈入口为其 GitHub Issues，已写入双语首页的支持说明及 `plugin.json` 的 `homepage` / `repository`。

## 版本、文档与提交

每完成一项有实际差异的修改就创建本地提交。每次提交从当前分支上一提交的 `plugins/unreal-engine/plugin.json` 的 `version` 递增（默认递增补丁号），文档改动也计入。

1. 每次提交都在仓库根目录下的 `Tools/Docs/CHANGELOG.md` 顶部记录版本、日期和实际变化，并同步 `README.md` 与 `README.zh-CN.md` 的当前版本及受影响说明。提交前取得的验证结果并入本次条目。
2. 提交标题先中文、后英文，用 ` / ` 分隔，描述同一项具体改动；使用正文时，每项说明也先中文、后英文。
3. 远程 `origin` 已指向上述公开仓库；仍仅作本地提交与本地标签，只有用户明确要求时才执行 `git push`（含标签）。

## 本地任务计划

需要将任务计划或进度写成文件时，放入 `Tools/Docs/Plan/`，按任务名称命名。恢复任务时先读对应计划，随进展更新已完成事项和下一步。仅更新私有计划时，无需升版、写 CHANGELOG 或提交。

根目录 `.gitignore` 单独列出 `/Tools/Docs/Plan/`。打包工作目录或导出归档时显式排除 `Tools/Docs/Plan/`。核对命令：

```sh
git check-ignore -v --no-index -- Tools/Docs/Plan/example.md
git ls-files -- Tools/Docs/Plan/
```

第二条命令正常应无输出。

## 来源同步、许可与安全边界

- 技能与工作流目录改编自 `codex-unreal-engine-skills`（0.1.8）与 Epic Games 上游 `unreal-engine-skills-for-claude-code-plugin`（3.1.2）；`shared.csv` 与 `ue5.9.csv` 保持与兄弟仓库一致的条目与去重口径。
- 许可确认：根目录 `LICENSE` 与插件目录 `plugins/unreal-engine/LICENSE` 均为 MIT 许可证（保留 `Copyright (c) 2026 Epic Games, Inc.`），适用于本仓库及随包分发的技能改编内容；插件图标 `assets/logo.svg` 来自作者的 `dsh-unreal-engine-skills`（MIT）；`assets/settings.html` 内联打包的前端依赖库（`@modelcontextprotocol/ext-apps`、`@modelcontextprotocol/client`、`@modelcontextprotocol/core` 等，Apache-2.0 / MIT）的完整声明见 `plugins/unreal-engine/THIRD_PARTY_NOTICES.md`。后续新增内容时保持许可声明清晰、明确非官方适配身份。
- 公开文档使用维护者署名 `liuli-zsl`，不写私人本机路径、个人邮箱或密钥。
- 不顺手修改用户的 `~/.gemini/config/config.json` 或 `~/.gemini/config/mcp_config.json`（仅在用户明确要求时调整全局 MCP 配置），不调用受限的宿主状态写 RPC。
- 编译、Live Coding 及间接触发编译的脚本需用户明确授权；只读检查不修改资产、不停止 PIE、不保存工程。

## 验证与交付

维护工作流时，分别以 `--version` 检查系列清单、以 `--engine` 检查具体安装。UE 5.9 的 81 项是多个构建的合集，文件缺失时保留其他构建已验证的条目。核对 `WidgetAnimationSkill` 的新旧路径、实际提供模块和 `[source missing]` 标记。现场可用性以目标工程返回的 `ListSkills` 和 `GetSkills` 为准。 修改后运行 `python -B -m unittest discover -s tests -v`。

区分四个验证层级并在交付与文档中分开记录：
1. **静态检查**：JSON 解析、Markdown 相对链接与锚点、技能 frontmatter、残留平台词筛查、离线查找脚本单元测试。
2. **安装副本与宿主状态检查**：`robocopy` 安装到 `~/.gemini/config/plugins/unreal-engine/`，校验源码与安装目录哈希一致；调用 Language Server `GetAllPlugins` 与 **`GetMcpServerStates`**，核对插件、技能、MCP 服务处于 `MCP_SERVER_STATUS_READY`、且 **`toolErrors` 与 `disabledTools` 均为空**、`toolUiMeta` 入口已注册。
3. **编辑器只读调用**：在运行中的 UE 编辑器上先发现工具 schema，再串行执行真实只读 MCP 调用（例如读取选中 Actor 或关卡名）。
4. **编辑与编译验证**：仅在用户明确授权后执行的编辑器修改或编译动作。
