# Unreal Engine Skills for Antigravity

[English](README.md) | 简体中文

当前版本 **0.1.3**。基于 Epic Games 的 Unreal Engine Skills（3.1.2）与 UE 5.8 / 5.9 内置工作流目录改编的 Antigravity 非官方插件。

## 最短使用路径

1. 确认本插件目录已复制到 `~/.gemini/config/plugins/antigravity-unreal-engine-skills/`。
2. 在 Antigravity 打开 **Customizations → Unreal Engine Skills for Antigravity → MCP**，点击 `unreal-mcp` 右侧的 **Configure**（或在首次启用插件时的弹窗中）依次填入 `127.0.0.1`、`8000`、`/mcp`（或目标编辑器的实际地址与端口）。
3. 在 Unreal Editor 中打开目标工程，启用 **Unreal MCP**（`ModelContextProtocol`）和 **All Toolsets**（或所需工具集），确认 MCP 服务已监听。
4. 在 Antigravity 对话中发送：“使用 `unreal-mcp` 技能读取当前选中的关卡 Actor，不修改工程。”返回空列表表示当前未选中任何 Actor。

多编辑器并行、HTTPS 端点或离线工作流检索见 [连接配置](skills/unreal-mcp/references/setup.md)、[操作与排障](skills/unreal-mcp/references/operations.md)、[`unreal-engine-workflows`](skills/unreal-engine-workflows/SKILL.md)、[来源说明](UPSTREAM.md) 与 [MIT 许可证](LICENSE)。
