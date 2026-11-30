# Unreal Engine Skills for Antigravity

[English](README.md) | 简体中文

面向 Google Antigravity 的非官方 Unreal Engine 插件，用于通过 Epic 官方 Unreal MCP 操作本机 Unreal Editor，并按引擎版本检索 **UE 5.8 和 5.9** 内置工作流。

当前版本：**0.1.0**（初始化仓库文档与插件清单）。

## 当前状态

本次初始提交（`0.1.0`）建立仓库维护文档、MIT 许可证以及位于 [`plugins/antigravity-unreal-engine-skills/`](plugins/antigravity-unreal-engine-skills/) 的 Antigravity 插件清单。四个 Unreal 技能（`unreal-mcp`、`unreal-engine-workflows`、`create-toolset`、`unreal-skill`）及离线工作流读取器将在 `0.1.1` 移植。

## 项目结构

| 路径 | 用途 |
| --- | --- |
| [`plugins/antigravity-unreal-engine-skills/`](plugins/antigravity-unreal-engine-skills/) | 可安装 Antigravity 插件目录（包含 `plugin.json`、`mcp_config.json`、`assets/logo.svg`、`LICENSE`）。 |
| [`AGENTS.md`](AGENTS.md) | 仓库协作规范、Antigravity 格式约束与验证层级说明。 |
| [`Tools/Docs/CHANGELOG.md`](Tools/Docs/CHANGELOG.md) | 逐版变更记录与验证范围。 |
| [`LICENSE`](LICENSE) | MIT 许可证（保留 Epic Games 版权声明）。 |

## 许可证

本仓库及随包插件采用 MIT 许可证并保留 Epic Games 原版权声明（[仓库许可证](LICENSE)、[插件许可证](plugins/antigravity-unreal-engine-skills/LICENSE)）。本项目为非官方适配版，与 Epic Games 无关联或背书关系。
