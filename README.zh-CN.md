# Unreal Engine Skills for Antigravity

[English](README.md) | 简体中文

在本地 Google Antigravity 会话中通过 MCP 操作 Unreal Editor、按目标版本检索内置引擎工作流，或编写工具集与 Unreal Agent Skill。本插件基于 [Epic 官方 Claude Code 插件](https://github.com/EpicGames/unreal-engine-skills-for-claude-code-plugin) 改编，为非官方适配版。

当前版本 **0.1.11**，同一插件支持 **UE 5.8 和 5.9**。三个源自上游的技能已同步 Epic **3.1.2** 更新。

[用 AI 智能体运行编辑器 Python](plugins/unreal-engine/skills/unreal-mcp/references/python-agents.md)。先用只读示例核对引擎版本，再按版本选择工具集注册和测试方式。

## 安装

需要 Antigravity（使用内置 `node` 运行时启动 MCP 桥接服务）与 Python 3（`python`，供离线工作流读取器使用）。在 Windows（PowerShell）中先克隆仓库，再在仓库根目录执行以下命令，将可安装插件目录复制到全局 Antigravity 插件目录（`unreal-engine`）：

```powershell
git clone https://github.com/liuli-zsl/antigravity-unreal-engine-skills.git
cd antigravity-unreal-engine-skills
robocopy plugins\unreal-engine "$env:USERPROFILE\.gemini\config\plugins\unreal-engine" /MIR /XD __pycache__
```

`robocopy` 退出码小于 `8` 表示成功。

内置的 `ue` 桥接服务（`scripts/unreal-mcp-server.mjs`，运行时服务名 `unreal-engine_ue`，工具全名前缀 `mcp_unreal-engine_ue_` 仅占 21 字符）开箱默认连接 `http://127.0.0.1:8000/mcp`，无需先在弹窗中填写变量即可启用。

## 编辑器配置与第一次连接验证

1. 用 Unreal Editor 打开目标工程，启用 **Unreal MCP**（`ModelContextProtocol`）和 **All Toolsets**（或需要的单个工具集），如提示重启则重启编辑器。
2. 确认 MCP 服务已监听（UE 5.8 默认关闭自动启动，UE 5.9 默认开启）。若需在当前会话手动启动 `8000` 端口，在编辑器控制台（`~`）执行 `ModelContextProtocol.StartServer 8000`。详见 [setup.md](plugins/unreal-engine/skills/unreal-mcp/references/setup.md)。
3. 在同一主机的 Antigravity 对话中发送：“使用 `unreal-mcp` 技能读取当前选中的关卡 Actor，不修改工程。”成功返回空列表即表示连接正常且当前无选中对象（若编辑器在 Antigravity 初始化之后才打开，可让智能体调用 `ue_status` 或在设置面板点 **检测连接 / 刷新工具**）。

连接后按编辑器实际提供的工具发现目录：UE 5.8 使用 `describe_toolset`，UE 5.9 使用 `describe_toolsets` 和 `describe_tools`。多编辑器并行时请分配不同端口并核对当前工程实例。详见 [`unreal-mcp`](plugins/unreal-engine/skills/unreal-mcp/SKILL.md) 与 [operations.md](plugins/unreal-engine/skills/unreal-mcp/references/operations.md)。

## 界面配置地址与多编辑器连接

插件根目录的 [`mcp_config.json`](plugins/unreal-engine/mcp_config.json) 通过内置 `node` 启动零依赖桥接服务，提供带**预填默认值**（`127.0.0.1`、`8000`、`/mcp`）的 **Unreal Editor 连接** MCP App 交互面板（`assets/settings.html`）：

1. 通过以下任一入口打开 **Unreal Editor 连接** 面板：
   - 左侧栏 **Plugins → Unreal Editor 连接**
   - 对话右侧栏 **`+` → Unreal Editor 连接**
   - 点击插件详情页第一条推荐提示（或让智能体调用 `open_settings`）
2. 修改 **IP / 主机名**（支持 IPv4、IPv6 或主机名）、**端口号**（1–65535）或 **URL 路径**（以 `/` 开头）后点击 **保存地址 / Save**；点击 **恢复默认值 / Restore Defaults** 一键恢复并保存 `http://127.0.0.1:8000/mcp`；点击 **检测连接 / 刷新工具** 探测编辑器并刷新工具目录。
3. 自定义地址持久化在 `${PLUGIN_DATA}/endpoint.json`（写入前备份为 `endpoint.json.bak`），普通修改保留已有 `https` 协议，插件重装或升级不会覆盖。

仅在需要**同时连接多个并行编辑器**时，才按以下步骤新增全局条目：

1. 在 Antigravity UI 打开 **Additional Options (...) > MCP Servers**，或编辑全局 `~/.gemini/config/mcp_config.json`，新增一个**不同名**的 Streamable HTTP 条目，例如：

```json
{
  "mcpServers": {
    "unreal-mcp-8001": {
      "url": "http://127.0.0.1:8001/mcp"
    }
  }
}
```

2. **不要**在全局再定义一个同名的 `ue` 或 `unreal-engine_ue`（MCP 服务名在用户配置与所有插件间全局共享）。
3. **不要**依赖直接修改安装副本 `~/.gemini/config/plugins/unreal-engine/mcp_config.json`，重装或更新插件会覆盖该目录。
4. 仅在用户明确要求时，才允许智能体修改全局 `~/.gemini/config/mcp_config.json`。

## 技能来源与 UE 版本

同一份安装同时支持 UE 5.8 和 5.9。前三项技能改编自 Epic 的 MIT 开源插件，第四项 [`unreal-engine-workflows`](plugins/unreal-engine/skills/unreal-engine-workflows/SKILL.md) 提供引擎内置工作流的在线与离线检索。

| 来源与工作流 | UE 5.8 可用 | UE 5.9 可用 |
| --- | --- | --- |
| Epic GitHub · `unreal-mcp`（操作编辑器）、`create-toolset`（编写 MCP 工具）、`unreal-skill`（编写引擎技能） | 三项均可用。引擎技能采用 Python 类或 UAsset 蓝图。 | 三项均可用。引擎同时支持 Markdown 技能。 |
| UE 自带 · 编辑器基础与 Niagara | 蓝图、室外光照、材质、技能编写；Niagara 基础、蓝图交互、清理、自定义 HLSL、关卡放置、优化、渲染器。 | 同左，共 11 项。 |
| UE 自带 · Dataflow、Chaos Cloth 与 PCG 资产 | Dataflow 图编辑、布料转换；PCG 图生成、关卡批处理、资产陈列、Biome Core 配置与排错、网格实例化、网格分区、形状语法。 | 同左，共 10 项。 |
| UE 自带 · 新增编辑器和 UI 工作流 | — | Actor 放置、资产差异比较、版本控制、UMG 基础、焦点导航、编辑器实用控件、运行时 UI 排错、MVVM 绑定、Slate 输入、控件动画、控件说明文档。 |
| UE 自带 · Sequencer、音频、渲染与变形 | — | Sequencer 核心、绑定、相机、Control Rig、动画工具、玩法事件、Director 蓝图、导入导出、关键帧、动画混合器；MetaSound 基础、分页、性能、预设、配方、触发拓扑、工作流选择；电影渲染图与队列、Scene Capture 诊断、ML Deformer、Texture Graph。 |
| UE 自带 · 动画生成与定制 | — | Sequencer 中的 AnimGenOffline 轨道、Kimodo 姿势生成、Mutable 可定制对象图编辑。 |
| UE 自带 · 引擎与平台 Markdown | — | 构建诊断、无界面运行、日志分析、体积裁剪及 6 个专题指南；另有 Wasm 部署、性能、纹理集。 |
| UE 自带 · PCG Markdown | — | PCG 总览、调试、手动编辑、性能、低端设备、运行时生成配置与验证（含 Landscape 与 MeshTerrain 分支）。 |
| UE 5.9 宿主集成 | — | Canvas 扩展编写（`unrealcanvas-extension-author`）与画布技能按当前 Canvas 能力使用；Unreal Assistant 共用编辑器注册表。[宿主说明](plugins/unreal-engine/skills/unreal-engine-workflows/references/canvas-assistant.md) |

**完整清单** · [5.8 和 5.9 共用的 21 项](plugins/unreal-engine/skills/unreal-engine-workflows/references/shared.csv) · [5.9 新增的 60 项](plugins/unreal-engine/skills/unreal-engine-workflows/references/ue5.9.csv)。UE 5.9 合计 81 项去重条目。

按 UE 5.9 系列查询时，清单涵盖多个构建。用 `--engine` 指向具体安装即可查看找到的文件数和 `[source missing]` 标记。实测 UE 5.8.4（CL 58902052）找到 21/21 项，UE 5.9.0（CL 61469031）找到 78/81 项，缺少 3 份 Wasm 指南。控件动画优先从 `EditorToolset` 读取，旧版可回退到 `WidgetAnimationToolset`。工程实际启用了哪些技能，以 `ListSkills` 返回为准。

### 离线工作流查找

可直接使用 Python 3 运行 [`engine_workflows.py`](plugins/unreal-engine/skills/unreal-engine-workflows/scripts/engine_workflows.py)：

```sh
python plugins/unreal-engine/skills/unreal-engine-workflows/scripts/engine_workflows.py --version 5.8
python plugins/unreal-engine/skills/unreal-engine-workflows/scripts/engine_workflows.py --version 5.9 --show SequencerCameraSkill
python plugins/unreal-engine/skills/unreal-engine-workflows/scripts/engine_workflows.py --engine "<target engine root>"
python plugins/unreal-engine/skills/unreal-engine-workflows/scripts/engine_workflows.py --engine "<target engine root>" --show BlueprintBasicsSkill --source
```

## 安全与编译授权

MCP 连接允许智能体对运行中的编辑器执行广泛操作，包括通过 `ProgrammaticToolset.execute_tool_script` 在编辑器进程内执行任意 Python 代码。建议在长会话前提交或暂存工程改动，结束后复查 diff。详见上游[安全说明](https://github.com/EpicGames/unreal-engine-skills-for-claude-code-plugin#security)。

触发编译、Live Coding 或间接触发编译的测试/脚本均需用户明确授权。

## 验证范围

在临时工程中，0.1.10 的 stdio 桥接服务从 UE 5.8.4 读回蓝图基础，从 UE 5.9.0 读回三项新增技能、控件动画和 MeshTerrain 配置正文。下表中的 Antigravity 界面验证来自早期版本。

| 范围 | 结果 |
| --- | --- |
| 静态检查与单元测试（`0.1.8`） | 通过 `node --check plugins/unreal-engine/scripts/unreal-mcp-server.mjs`、`python -m unittest discover -s tests -v`（6 项测试，覆盖全部本地工具与 UE 5.9 长工具名的 64 字符 `^[a-zA-Z0-9_-]{1,64}$` 校验）与 `check_links.py`。 |
| 插件安装与宿主加载（`0.1.8`） | 已复制到 `~/.gemini/config/plugins/unreal-engine/`（20 个文件 SHA-256 与源码一致）。`GetAllPlugins` 返回 `name: unreal-engine`、`version: 0.1.8`、`homepage` / `repository` 已指向本仓库、4 个技能与服务 `unreal-engine_ue`；`GetMcpServerStates` 已在 UE 5.9（75 个工具：5 个本地 + 70 个 UE 5.9，`0.1.6`）与 UE 5.8（8 个工具：5 个本地 + 3 个 UE 5.8，`0.1.6`–`0.1.8`）实测确认 `MCP_SERVER_STATUS_READY`、**0 个 `disabledTools`**、**0 条非空 `toolErrors`**。 |
| 运行中 UE 5.9 编辑器只读实测 | 已在自定义端口 `9999` 实测通过（`0.1.5`–`0.1.6`，`endpoint.json` 已迁至 `plugin_data/unreal-engine/`）：`ue_status` 发现 70 个工具；`list_toolsets` 返回 150 个工具集；`describe_toolsets` / `describe_tools` 读取 Schema；`GetCurrentLevel` 返回 `/Game/ThirdPerson/Lvl_ThirdPerson`；`GetSelectedActors` 返回 `[]`；`ListSkills` 返回 87 个技能键；`GetSkills` 成功读取 Python（`BlueprintBasicsSkill`，3,159 字符）、蓝图 UAsset（`Skill_PCGGraphGeneration_C`，10,114 字符）与 Markdown（`/Skills/Engine/unreal-log-triage`，5,499 字符）正文。 |
| 运行中 UE 5.8 编辑器只读实测 | 已在自定义端口 `9999` 实测通过（`0.1.6`，由 UE 5.9 切至 UE 5.8 自动切换会话与工具列表，无需重启 Antigravity）：`GetMcpServerStates` 为 `MCP_SERVER_STATUS_READY`，共 8 个工具（5 个本地 + 3 个 UE 5.8 上游：`list_toolsets`、`describe_toolset`、`call_tool`）、0 个 `disabledTools`、0 条非空 `toolErrors`；`ue_status` 返回已连接（3 个工具）；`list_toolsets` 返回 53 个工具集；`describe_toolset` 串行读取 `EditorToolset.EditorAppToolset`、`editor_toolset.toolsets.scene.SceneTools` 与 `ToolsetRegistry.AgentSkillToolset` 完整 Schema；`call_tool` 返回 `/Temp/Untitled_1`（`SceneTools.get_current_level`）、`[]`（`EditorAppToolset.GetSelectedActors`）、20 个技能键（`AgentSkillToolset.ListSkills`，与离线 21 项目录对齐，仅缺未启用的 `ChaosClothAssetConversionSkill`），且 `AgentSkillToolset.GetSkills` 完整读回 UE 5.8 三类格式正文：Python（`BlueprintBasicsSkill`，1,822 字符）、蓝图 UAsset（`Skill_PCGGraphGeneration_C`，10,107 字符）与 C++ `/Script/`（`DataflowGraphEditingSkill`，151,821 字符）。 |

各版本的完整验证记录见 [Tools/Docs/CHANGELOG.md](Tools/Docs/CHANGELOG.md)。

## 项目结构

| 路径 | 用途 |
| --- | --- |
| [`plugins/unreal-engine/`](plugins/unreal-engine/) | 可安装插件根目录（含 `plugin.json`、`mcp_config.json`、`scripts/unreal-mcp-server.mjs`、`assets/settings.html`、`skills/`、`UPSTREAM.md`、`LICENSE`、`THIRD_PARTY_NOTICES.md`、`assets/logo.svg`）。 |
| [`tests/`](tests/) | 离线工作流读取器与 MCP 桥接设置服务单元测试（`test_engine_workflows.py`、`test_mcp_server.py`）。 |
| [`AGENTS.md`](AGENTS.md) | 维护约定、Antigravity 格式约束与验证层级说明。 |
| [`Tools/Docs/CHANGELOG.md`](Tools/Docs/CHANGELOG.md) | 逐版变更记录与验证范围。 |

## 开发与测试

在本地运行单元测试（不触发任何 UE 编译）：

```sh
python -m unittest discover -s tests -v
```

## 相关项目

- [EpicGames/unreal-engine-skills-for-claude-code-plugin](https://github.com/EpicGames/unreal-engine-skills-for-claude-code-plugin) — 上游 MIT 开源 Claude Code 插件。
- [codex-unreal-engine-skills](https://github.com/liuli-zsl/codex-unreal-engine-skills)（0.1.8）— 兄弟 Codex 适配仓库，本插件的四个技能与工作流读取器移植自该版本。
- [dsh-unreal-engine-skills](https://github.com/liuli-zsl/dsh-unreal-engine-skills)（1.2.0）— 兄弟 DeepSeek Harness 插件，参考其安全提示与 `logo.svg`。

## 支持与反馈

本 Antigravity 适配版由 `liuli-zsl` 维护。安装或连接遇到问题，可在 [GitHub Issues](https://github.com/liuli-zsl/antigravity-unreal-engine-skills/issues) 反馈。

## 许可证

本仓库由 `liuli-zsl` 维护。仓库与可安装插件均采用 MIT 许可证并保留 Epic Games 原版权声明（[仓库许可证](LICENSE)、[插件许可证](plugins/unreal-engine/LICENSE)、[来源说明](plugins/unreal-engine/UPSTREAM.md)）；`assets/settings.html` 内联打包的 Apache-2.0 / MIT 第三方前端依赖库声明见 [第三方许可声明](plugins/unreal-engine/THIRD_PARTY_NOTICES.md)。本项目为非官方适配版，与 Epic Games 无关联或背书关系。
