# Unreal Engine Skills for Antigravity

[English](README.md) | 简体中文

当前版本 **0.1.11**。基于 Epic Games 的 Unreal Engine Skills（3.1.2）与 UE 5.8 / 5.9 内置工作流目录改编的 Antigravity 非官方插件。

[用 AI 智能体运行编辑器 Python](skills/unreal-mcp/references/python-agents.md)。先用只读示例核对引擎版本，再按版本选择工具集注册和测试方式。

## 最短使用路径

1. 确认本插件目录已复制到 `~/.gemini/config/plugins/unreal-engine/`。
2. 插件内置的 `ue` 桥接服务（`unreal-engine_ue`）开箱默认连接 `http://127.0.0.1:8000/mcp`。如需查看或修改地址（界面已预填默认值 `127.0.0.1`、`8000`、`/mcp`），可从左侧栏 **Plugins → Unreal Editor 连接**、右侧栏 **`+` → Unreal Editor 连接** 或本页第一条推荐提示（调用 `open_settings`）打开设置面板。
3. 在 Unreal Editor 中打开目标工程，启用 **Unreal MCP**（`ModelContextProtocol`）和 **All Toolsets**（或所需工具集），确认 MCP 服务已监听。
4. 在 Antigravity 对话中发送：“使用 `unreal-mcp` 技能读取当前选中的关卡 Actor，不修改工程。”返回空列表表示当前未选中任何 Actor。

多编辑器并行或离线工作流检索见 [连接配置](skills/unreal-mcp/references/setup.md)、[操作与排障](skills/unreal-mcp/references/operations.md)、[`unreal-engine-workflows`](skills/unreal-engine-workflows/SKILL.md)、[来源说明](UPSTREAM.md)、[MIT 许可证](LICENSE) 与 [第三方许可声明](THIRD_PARTY_NOTICES.md)。
