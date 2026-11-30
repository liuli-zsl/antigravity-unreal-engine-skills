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

The plugin's [`mcp_config.json`](../../../mcp_config.json) declares a Streamable
HTTP connection named `unreal-mcp` with three native Antigravity `variables`
(`UE_MCP_HOST`, `UE_MCP_PORT`, `UE_MCP_PATH`) interpolated into
`http://${UE_MCP_HOST}:${UE_MCP_PORT}${UE_MCP_PATH}`:

```json
{
  "mcpServers": {
    "unreal-mcp": {
      "url": "http://${UE_MCP_HOST}:${UE_MCP_PORT}${UE_MCP_PATH}",
      "variables": [
        {
          "name": "UE_MCP_HOST",
          "title": "IP / 主机名 (Host)",
          "description": "Unreal Editor 所在地址，默认填 127.0.0.1（IPv6 请加方括号如 [::1]，不要带 http:// 或端口） / Editor host or IP, default: 127.0.0.1"
        },
        {
          "name": "UE_MCP_PORT",
          "title": "端口号 (Port)",
          "description": "Unreal MCP 监听端口（1-65535），默认填 8000 / Listening port 1-65535, default: 8000"
        },
        {
          "name": "UE_MCP_PATH",
          "title": "URL 路径 (URL Path)",
          "description": "以 / 开头的 MCP 路径，默认填 /mcp / Endpoint path starting with /, default: /mcp"
        }
      ]
    }
  }
}
```

This bundled entry is active only while the plugin is enabled. Antigravity uses
Streamable HTTP via `"url"` (or `"serverUrl"`) and does not support legacy
HTTP+SSE endpoints. The local UE server has no token authentication by default;
keep it on loopback.

To configure or switch the endpoint for a single active editor:

1. In the Antigravity UI, open **Customizations → Unreal Engine Skills for
   Antigravity → MCP** and click **Configure** next to `unreal-mcp` (Antigravity
   also prompts for these values on first enable because `variables` do not
   pre-populate defaults). In the Antigravity CLI, run `/plugin` and select
   `Configure MCP servers...`.
2. Fill in **IP / 主机名 (Host)** (`127.0.0.1`, or `[::1]` with brackets for
   IPv6), **端口号 (Port)** (`8000`), and **URL 路径 (URL Path)** (`/mcp`).
3. Saving restarts and reconnects the plugin's MCP server automatically, and
   your values persist across plugin reinstalls and upgrades.

For multiple concurrently running editors (or when connecting to an HTTPS
endpoint):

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

3. Do **not** add another global entry with the same name `unreal-mcp`, and do
   not rely on editing the installed copy under
   `~/.gemini/config/plugins/antigravity-unreal-engine-skills/mcp_config.json`,
   because reinstalling or updating the plugin overwrites the plugin directory.

`ModelContextProtocol.GenerateClientConfig` in UE has no Antigravity target.
Configure Antigravity via the plugin's **MCP → Configure** dialog or your
global `~/.gemini/config/mcp_config.json`, and do not silently disable or
duplicate a working connection.

## Several editors on the same machine

Give each concurrently running editor a fixed port via its project preferences
or the launch argument `-ModelContextProtocolPort=<port>`. A second editor
cannot bind the same address and port. A client using the first port will keep
reaching the first editor.

When switching between editors one at a time, you can update `UE_MCP_PORT` in
the plugin's **MCP → Configure** dialog. For simultaneous connections from
Antigravity, assign each editor a distinct port and register a distinct named
Streamable HTTP entry per port in global `~/.gemini/config/mcp_config.json`
(for example `unreal-mcp-8001`, `unreal-mcp-8002`). Switching Git branches does
not select an editor. [Verify the instance](operations.md#identify-the-editor)
through the intended connection.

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
