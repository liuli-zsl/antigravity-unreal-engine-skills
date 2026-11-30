# Antigravity Setup for Unreal MCP

Use this reference only when setup or connection recovery is part of the task.
Inspect the current working configuration before changing anything. Keep an
already functioning connection and user-specified endpoint.

## 1. Confirm the target project and host

Identify the intended `.uproject` and ensure Unreal Editor is reachable from the
same host where Antigravity runs (loopback `127.0.0.1` does not reach a local
editor from a remote or container environment). For launcher projects the root
contains the `.uproject`; source engine workspaces may have
`GenerateProjectFiles.bat`, `.sh`, or `.command`. A bare `Engine` folder alone is
not a reliable root marker. Do not edit an unrelated project.

## 2. Enable the server and tools

In UE 5.8 and 5.9 Preview, check `Unreal MCP` (`ModelContextProtocol`) and `All Toolsets`
(`AllToolsets`) through Edit > Plugins. Individual toolset plugins may replace
the aggregate when a narrower surface is wanted. The registry dependency is
enabled automatically. Restart only as part of an authorized setup action.

Inspect and preserve existing `.uproject` entries if editing the file directly.
Enabling only the transport does not guarantee the required toolsets are loaded.

## 3. Start the intended endpoint

Read the intended editor's existing settings and startup logs first. Preserve
its port and URL path. UE 5.8 documents auto-start as off by default. In 5.9
Preview it defaults to on, under Editor Preferences > Agentic Workflows > Model
Context Protocol. In the example below use the section for your engine and
put the three values under that section.

| Engine | Section in `EditorPerProjectUserSettings.ini` |
| --- | --- |
| UE 5.8 | `[/Script/ModelContextProtocolEngine.ModelContextProtocolSettings]` |
| UE 5.9 Preview | `[/Script/ModelContextProtocol.ModelContextProtocolSettings]` |

```ini
bAutoStartServer=True
ServerPortNumber=8000
ServerUrlPath=/mcp
```

Per-user settings normally live in
`<Project>/Saved/Config/<Platform>Editor/EditorPerProjectUserSettings.ini`.
Prefer the editor UI while it is running; do not overwrite its active settings.

When manual startup is actually needed, use the UE console and substitute the
intended editor's actual configured port for `<port>`; do not enter the angle
brackets literally:

```text
ModelContextProtocol.StartServer <port>
```

A no-argument start command may use the API default instead of a custom editor
port. Starting again can stop an existing MCP instance first. Use an explicit
port derived from the current configuration, and do not restart a working server
merely to follow this setup guide. Check the installed engine version's behavior
when diagnosing a discrepancy.

## 4. Connect Antigravity

The plugin's [`mcp_config.json`](../../../mcp_config.json) launches the bundled
zero-dependency Node.js stdio bridge (`scripts/unreal-mcp-server.mjs`) via
Antigravity's built-in `node` runtime:

```json
{
  "mcpServers": {
    "ue": {
      "command": "node",
      "args": [
        "${PLUGIN_ROOT}/scripts/unreal-mcp-server.mjs"
      ]
    }
  }
}
```

It defaults out-of-the-box to `http://127.0.0.1:8000/mcp` (UE's official
first-setup default) and forwards tool discovery and `tools/call` to the Unreal
Editor over Streamable HTTP. Antigravity namespaces this server as
`antigravity-unreal-engine-skills_ue` (`mcp_antigravity-unreal-engine-skills_ue_<tool>`).
It does not support legacy HTTP+SSE endpoints. The local UE server has no token
authentication by default; keep it on loopback.

To inspect or change the endpoint for a single active editor (with pre-filled
defaults `127.0.0.1`, `8000`, `/mcp`):

1. Open the **Unreal Editor 连接** MCP App panel from **Plugins → Unreal Editor
   连接** in the left sidebar, the side-pane **`+` → Unreal Editor 连接** menu,
   or by calling `open_settings` (or clicking the first suggested prompt on the
   plugin page).
2. Edit **IP / 主机名** (IPv4, IPv6, or hostname; IPv6 brackets are added
   automatically when building the URL), **端口号** (`1`–`65535`), or **URL 路径**
   (starting with `/`), then click **保存地址 / Save** (or **恢复默认值 / Restore
   Defaults** to write `http://127.0.0.1:8000/mcp`).
3. Saving persists the URL to `${PLUGIN_DATA}/endpoint.json` (with
   `endpoint.json.bak` backup), preserves an existing `https` scheme on ordinary
   edits, probes the updated editor, and emits `notifications/tools/list_changed`.
   Saved values survive plugin reinstalls and upgrades.
4. If the Unreal Editor starts after Antigravity connects, run `ue_status` or
   click **检测连接 / 刷新工具** in the settings panel to refresh forwarded Unreal
   tools.

For multiple concurrently running editors at the same time:

1. Open **Additional Options (...) > MCP Servers** in the Antigravity UI, or
   edit global `~/.gemini/config/mcp_config.json` manually (an agent must edit
   this file only when the user explicitly requests it).
2. Add a differently named entry using `"url"` — for example:

```json
{
  "mcpServers": {
    "unreal-mcp-8001": {
      "url": "http://127.0.0.1:8001/mcp"
    }
  }
}
```

3. Do **not** add another global entry named `ue` or `antigravity-unreal-engine-skills_ue`, and do
   not rely on editing the installed copy under
   `~/.gemini/config/plugins/antigravity-unreal-engine-skills/mcp_config.json`,
   because reinstalling or updating the plugin overwrites the plugin directory.

`ModelContextProtocol.GenerateClientConfig` in UE has no Antigravity target.
Configure Antigravity via the **Unreal Editor 连接** panel or your global
`~/.gemini/config/mcp_config.json`, and do not silently disable or duplicate a
working connection.

## Several editors on the same machine

Give each concurrently running editor a fixed port via its project preferences
or the launch argument `-ModelContextProtocolPort=<port>`. A second editor
cannot bind the same address and port. A client using the first port will keep
reaching the first editor.

When switching between editors one at a time, you can update the port in the
**Unreal Editor 连接** panel. For simultaneous connections from Antigravity,
assign each editor a distinct port and register a distinct named Streamable HTTP
entry per port in global `~/.gemini/config/mcp_config.json` (for example
`unreal-mcp-8001`, `unreal-mcp-8002`). Switching Git branches does not select
an editor. [Verify the instance](operations.md#identify-the-editor) through the
intended connection.

## 5. Verify the actual state

1. Check UE's `LogModelContextProtocol` and `LogHttpListener` output for startup
   and successful binding on the intended port.
2. Refresh or inspect active MCP servers under **Additional Options (...) > MCP Servers**
   when a changed connection requires it.
3. Discover the MCP tools and perform a read-only Unreal domain call, such as
   `GetSelectedActors` after reading its live schema.
4. Report an empty result as no selected actors, not a connection error.

A TCP connection or HTTP response (including 404) does not establish MCP
initialization. An initialized session or cached tool list alone does not prove
that an editor domain call can currently execute.

## Optional proxy

The upstream supports a proxy when the engine ships
`Engine/Plugins/Experimental/ModelContextProtocol/Extras/Proxy`. This adaptation
does not install it or change the direct HTTP connection automatically. If the
user requests it, inspect that engine version's README and Antigravity's
`mcp_config.json` stdio schema (`command` / `args` / `env`) first. See
[operations.md](operations.md) for recovery semantics and the
[upstream setup reference](https://github.com/EpicGames/unreal-engine-skills-for-claude-code-plugin/blob/main/skills/unreal-mcp/references/setup.md).
