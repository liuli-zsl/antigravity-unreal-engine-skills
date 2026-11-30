# Unreal Engine Skills for Antigravity

[English](README.md) | 简体中文

在本地 Google Antigravity 会话中通过 MCP 操作 Unreal Editor、按目标版本检索内置引擎工作流，或编写工具集与 Unreal Agent Skill。本插件基于 [Epic 官方 Claude Code 插件](https://github.com/EpicGames/unreal-engine-skills-for-claude-code-plugin) 改编，为非官方适配版。

当前版本 **0.1.3**，同一插件支持 **UE 5.8 和 5.9**。三个源自上游的技能已同步 Epic **3.1.2** 更新。

## 安装

需要 Antigravity 与 Python 3（`python`，供离线工作流读取器使用）。在 Windows（PowerShell）的仓库根目录执行以下命令，将可安装插件目录复制到全局 Antigravity 插件目录：

```powershell
robocopy plugins\antigravity-unreal-engine-skills "$env:USERPROFILE\.gemini\config\plugins\antigravity-unreal-engine-skills" /MIR /XD __pycache__
```

`robocopy` 退出码小于 `8` 表示成功。

复制完成后，在 Antigravity 打开 **Customizations → Unreal Engine Skills for Antigravity → MCP**，点击 `unreal-mcp` 右侧的 **Configure**（或在首次启用插件时的弹窗中）依次填写三项：

- **IP / 主机名 (Host)**：默认填 `127.0.0.1`
- **端口号 (Port)**：默认填 `8000`
- **URL 路径 (URL Path)**：默认填 `/mcp`

由于 Antigravity 的 `variables` 机制不支持在清单中预设默认值，首次使用需填写一次；保存后会自动重连 MCP，且插件后续更新不会覆盖您的设置。

## 编辑器配置与第一次连接验证

1. 用 Unreal Editor 打开目标工程，启用 **Unreal MCP**（`ModelContextProtocol`）和 **All Toolsets**（或需要的单个工具集），如提示重启则重启编辑器。
2. 确认 MCP 服务已监听（UE 5.8 默认关闭自动启动，UE 5.9 Preview 默认开启）。若需在当前会话手动启动 `8000` 端口，在编辑器控制台（`~`）执行 `ModelContextProtocol.StartServer 8000`。详见 [setup.md](plugins/antigravity-unreal-engine-skills/skills/unreal-mcp/references/setup.md)。
3. 在同一主机的 Antigravity 对话中发送：“使用 `unreal-mcp` 技能读取当前选中的关卡 Actor，不修改工程。”成功返回空列表即表示连接正常且当前无选中对象。

连接后按编辑器实际提供的工具发现目录：UE 5.8 使用 `describe_toolset`，UE 5.9 Preview 使用 `describe_toolsets` 和 `describe_tools`。多编辑器并行时请分配不同端口并核对当前工程实例。详见 [`unreal-mcp`](plugins/antigravity-unreal-engine-skills/skills/unreal-mcp/SKILL.md) 与 [operations.md](plugins/antigravity-unreal-engine-skills/skills/unreal-mcp/references/operations.md)。

## 界面配置地址与多编辑器连接

插件根目录的 [`mcp_config.json`](plugins/antigravity-unreal-engine-skills/mcp_config.json) 将 `unreal-mcp` 声明为 `http://${UE_MCP_HOST}:${UE_MCP_PORT}${UE_MCP_PATH}` 并附带三项原生 `variables`。日常切换单个编辑器的地址或端口时，直接在插件详情页 **MCP → Configure**（CLI 下为 `/plugin` → `Configure MCP servers...`）修改并保存即可，无需停用插件。

仅在需要**同时连接多个并行编辑器**或使用 **HTTPS** 端点时，才按以下步骤新增全局条目：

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

2. **不要**在全局再定义一个同名的 `unreal-mcp`（MCP 服务名在用户配置与所有插件间全局共享）。
3. **不要**依赖直接修改安装副本 `~/.gemini/config/plugins/antigravity-unreal-engine-skills/mcp_config.json`，重装或更新插件会覆盖该目录。
4. 仅在用户明确要求时，才允许智能体修改全局 `~/.gemini/config/mcp_config.json`。

## 技能来源与 UE 版本

同一份安装同时支持 UE 5.8 和 5.9。前三项技能改编自 Epic 的 MIT 开源插件，第四项 [`unreal-engine-workflows`](plugins/antigravity-unreal-engine-skills/skills/unreal-engine-workflows/SKILL.md) 提供引擎内置工作流的在线与离线检索。

| 来源与工作流 | UE 5.8 可用 | UE 5.9 可用 |
| --- | --- | --- |
| Epic GitHub · `unreal-mcp`（操作编辑器）、`create-toolset`（编写 MCP 工具）、`unreal-skill`（编写引擎技能） | 三项均可用。引擎技能采用 Python 类或 UAsset 蓝图。 | 三项均可用。引擎同时支持 Markdown 技能。 |
| UE 自带 · 编辑器基础与 Niagara | 蓝图、室外光照、材质、技能编写；Niagara 基础、蓝图交互、清理、自定义 HLSL、关卡放置、优化、渲染器。 | 同左，共 11 项。 |
| UE 自带 · Dataflow、Chaos Cloth 与 PCG 资产 | Dataflow 图编辑、布料转换；PCG 图生成、关卡批处理、资产陈列、Biome Core 配置与排错、网格实例化、网格分区、形状语法。 | 同左，共 10 项。 |
| UE 自带 · 新增编辑器和 UI 工作流 | — | Actor 放置、资产差异比较、版本控制、UMG 基础、焦点导航、编辑器实用控件、运行时 UI 排错、MVVM 绑定、Slate 输入、控件动画、控件说明文档。 |
| UE 自带 · Sequencer、音频、渲染与变形 | — | Sequencer 核心、绑定、相机、Control Rig、动画工具、玩法事件、Director 蓝图、导入导出、关键帧、动画混合器；MetaSound 基础、分页、性能、预设、配方、触发拓扑、工作流选择；电影渲染图与队列、Scene Capture 诊断、ML Deformer、Texture Graph。 |
| UE 自带 · 引擎与平台 Markdown | — | 构建诊断、无界面运行、日志分析、体积裁剪及 6 个专题指南；另有 Wasm 部署、性能、纹理集。 |
| UE 自带 · PCG Markdown | — | PCG 总览、调试、手动编辑、性能、低端设备、运行时生成配置与验证（含 Landscape 与 MeshTerrain 分支）。 |
| UE 5.9 宿主集成 | — | Canvas 扩展编写（`unrealcanvas-extension-author`）与画布技能按当前 Canvas 能力使用；Unreal Assistant 共用编辑器注册表。[宿主说明](plugins/antigravity-unreal-engine-skills/skills/unreal-engine-workflows/references/canvas-assistant.md) |

**完整清单** · [5.8 和 5.9 共用的 21 项](plugins/antigravity-unreal-engine-skills/skills/unreal-engine-workflows/references/shared.csv) · [5.9 新增的 57 项](plugins/antigravity-unreal-engine-skills/skills/unreal-engine-workflows/references/ue5.9.csv)。UE 5.9 合计 78 项去重条目。

### 离线工作流查找

可直接使用 Python 3 运行 [`engine_workflows.py`](plugins/antigravity-unreal-engine-skills/skills/unreal-engine-workflows/scripts/engine_workflows.py)：

```sh
python plugins/antigravity-unreal-engine-skills/skills/unreal-engine-workflows/scripts/engine_workflows.py --version 5.8
python plugins/antigravity-unreal-engine-skills/skills/unreal-engine-workflows/scripts/engine_workflows.py --version 5.9 --show SequencerCameraSkill
python plugins/antigravity-unreal-engine-skills/skills/unreal-engine-workflows/scripts/engine_workflows.py --engine "<target engine root>" --show BlueprintBasicsSkill --source
```

## 安全与编译授权

MCP 连接允许智能体对运行中的编辑器执行广泛操作，包括通过 `ProgrammaticToolset.execute_tool_script` 在编辑器进程内执行任意 Python 代码。建议在长会话前提交或暂存工程改动，结束后复查 diff。详见上游[安全说明](https://github.com/EpicGames/unreal-engine-skills-for-claude-code-plugin#security)。

触发编译、Live Coding 或间接触发编译的测试/脚本均需用户明确授权。

## 验证范围

| 范围 | 结果 |
| --- | --- |
| 静态检查与单元测试 | 通过 `python -m unittest discover -s tests -v`（2 项测试）、工作流读取命令、JSON 解析、SKILL frontmatter、相对链接与残留词检查。 |
| 插件安装与宿主加载（`0.1.3`） | 已复制到 `~/.gemini/config/plugins/antigravity-unreal-engine-skills/`（共 17 个文件，SHA-256 与源码一致）。`GetAllPlugins` 返回版本 `0.1.3`，加载 4 个技能（`create-toolset`、`unreal-engine-workflows`、`unreal-mcp`、`unreal-skill`）及 MCP 服务 `antigravity-unreal-engine-skills_unreal-mcp`（`http://${UE_MCP_HOST}:${UE_MCP_PORT}${UE_MCP_PATH}`），完整识别 3 项 `variables`（`UE_MCP_HOST`、`UE_MCP_PORT`、`UE_MCP_PATH`）；在界面首次填写变量前插件处于待配置的 `disabled: true` 状态。 |
| 运行中 UE 编辑器只读调用 | 未实测：当前验证会话未暴露 `unreal-mcp` 工具，未执行 UE 编辑器调用。 |

各版本的完整验证记录见 [Tools/Docs/CHANGELOG.md](Tools/Docs/CHANGELOG.md)。

## 项目结构

| 路径 | 用途 |
| --- | --- |
| [`plugins/antigravity-unreal-engine-skills/`](plugins/antigravity-unreal-engine-skills/) | 可安装插件根目录（含 `plugin.json`、`mcp_config.json`、`skills/`、`UPSTREAM.md`、`LICENSE`、`assets/logo.svg`）。 |
| [`tests/`](tests/) | 离线工作流读取器单元测试（`test_engine_workflows.py`）。 |
| [`AGENTS.md`](AGENTS.md) | 维护约定、Antigravity 格式约束与验证层级说明。 |
| [`Tools/Docs/CHANGELOG.md`](Tools/Docs/CHANGELOG.md) | 逐版变更记录与验证范围。 |

## 开发与测试

在本地运行单元测试（不触发任何 UE 编译）：

```sh
python -m unittest discover -s tests -v
```

## 相关项目

- [EpicGames/unreal-engine-skills-for-claude-code-plugin](https://github.com/EpicGames/unreal-engine-skills-for-claude-code-plugin) — 上游 MIT 开源 Claude Code 插件。
- `codex-unreal-engine-skills`（0.1.8）— 兄弟 Codex 适配仓库，本插件的四个技能与工作流读取器移植自该版本。
- `dsh-unreal-engine-skills`（1.2.0）— 兄弟 DeepSeek Harness 插件，参考其安全提示与 `logo.svg`。

## 许可证

本仓库由 `liuli-zsl` 在本地维护（尚未配置远程或发布）。仓库与可安装插件均采用 MIT 许可证并保留 Epic Games 原版权声明（[仓库许可证](LICENSE)、[插件许可证](plugins/antigravity-unreal-engine-skills/LICENSE)、[来源说明](plugins/antigravity-unreal-engine-skills/UPSTREAM.md)）。本项目为非官方适配版，与 Epic Games 无关联或背书关系。
