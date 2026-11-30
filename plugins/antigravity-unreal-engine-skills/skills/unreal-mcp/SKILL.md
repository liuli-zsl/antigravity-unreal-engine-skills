---
name: unreal-mcp
description: "Inspect or change a live Unreal Editor through Epic's official MCP. Use for actual editor or asset tasks and connection diagnosis; skip conceptual Unreal questions that need no project access."
---

# Unreal MCP for Antigravity

Use Epic's official Unreal MCP server and discover its live schemas. This package
changes the client integration, not the Unreal tool implementations.

## Connection in Antigravity

- The plugin's [`mcp_config.json`](../../mcp_config.json) declares `unreal-mcp`
  using `http://${UE_MCP_HOST}:${UE_MCP_PORT}${UE_MCP_PATH}` with three
  native configuration variables (`UE_MCP_HOST`, `UE_MCP_PORT`, `UE_MCP_PATH`).
  In the Antigravity UI, open **Customizations → Unreal Engine Skills for
  Antigravity → MCP** and click **Configure** next to `unreal-mcp` (you are
  also prompted on first enable; in the CLI, use `/plugin` →
  `Configure MCP servers...`). Standard defaults to enter are `127.0.0.1`,
  `8000`, and `/mcp`. Saving reconnects the MCP server automatically and
  persists across plugin updates.
- Discover the actual tool handles rather than guessing their names; Antigravity
  may namespace or prefix plugin MCP tool names (for example,
  `antigravity-unreal-engine-skills_unreal-mcp`).
- When connecting to multiple concurrently running editors or an HTTPS endpoint,
  do not redefine another global server named `unreal-mcp` and do not rely on
  editing the installed plugin's `mcp_config.json` (reinstalling or updating
  the plugin overwrites that file). Instead, add a differently named Streamable
  HTTP entry (for example `"unreal-mcp-8001": {"url": "http://127.0.0.1:8001/mcp"}`)
  in global `~/.gemini/config/mcp_config.json` or via **Additional Options (...)
  > MCP Servers**.
- An agent must edit global `~/.gemini/config/mcp_config.json` only when the
  user explicitly asks for that configuration change.
- When the Unreal Editor is closed or its MCP server is stopped, `unreal-mcp`
  reporting connection errors is expected.

## Antigravity operating contract

- Explicit user instructions and authorization boundaries take precedence over
  this skill. An analysis request does not authorize project edits.
- Run against an Unreal Editor reachable from the current host. If the agent is
  running in a remote or container environment, `127.0.0.1` is not the user's
  local Unreal Editor.
- Prefer the already available Unreal connection. Discover the actual tool
  handles rather than guessing their names.
- Resolve the endpoint from the user's existing working connection and intended
  Unreal Editor configuration/logs. Preserve a custom port and URL path.
- Never overwrite an existing user MCP configuration with the bundled
  `http://127.0.0.1:8000/mcp` example.
- Do not rewrite global client configuration, restart the editor, change
  permissions, or install a proxy merely because a tool is not visible.

## Discover, then dispatch

Inspect the connected server's advertised tools. Use `list_toolsets` when you
need to find the toolset. Follow the route the server offers:

| Advertised tools | How to obtain the schema |
| --- | --- |
| `describe_toolset` (UE 5.8) | Pass the exact toolset name in `toolset_name`. Read the selected tool's schema. |
| `describe_toolsets` and `describe_tools` (UE 5.9 Preview) | List tools with `toolset_names` (an array). For a known tool, pass its qualified name in the `tool_names` array to `describe_tools`. To fetch schemas for a whole toolset, pass `include_schemas: true` to `describe_toolsets`. |
| Domain tool exposed directly (tool search disabled) | Read its advertised schema and call its native handle directly. |

In tool-search mode, use `call_tool` with the returned toolset name in
`toolset_name`, the member name in `tool_name`, and an `arguments` object matching
the tool's schema. Omit `toolset_name` for a top-level tool. Never dispatch
`call_tool` through itself. Serialize calls and check each response.

When multiple editors are open, confirm which project and engine this session
reaches before changing editor state. See [instance identification](references/operations.md#identify-the-editor).

## Load relevant Unreal Agent Skills

For a domain workflow, identify the target editor and its engine version first.
Use the [versioned engine catalog](../unreal-engine-workflows/SKILL.md) for the
matching series. Discover `AgentSkillToolset`, call `ListSkills`, then pass the
relevant returned paths to `GetSkills`. The current registry determines which
built-in and project-specific instructions are available. After switching
editors, repeat discovery. If the version is unknown, resolve it before using
version-specific instructions.

## Compilation and editor changes

- Do not initiate Build, compilation, or Live Coding without explicit user
  authorization for that operation. A request to edit or fix code alone does not
  authorize compilation. Reuse prior authorization within its stated scope.
- Inspect tool schemas and scripts for compilation side effects before calling
  them. Tests or scripts that trigger compilation require the same authorization.
- If compilation is already running, wait or report the busy state; do not start
  another compile. Once authorized, use the actual available compile tool and
  wait for its result instead of assuming success.
- Inspect PIE state before an editor-only operation. Do not stop a running session
  without authorization when stopping it changes the user's active work.
- Preserve a recovery point before risky bulk changes. Respect requests to keep
  changes unsaved. Do not delete, move, or overwrite unrelated assets.
- Read returned status fields as well as transport errors. A successful HTTP
  response alone does not prove an asset operation or compilation succeeded.

## Connection failures and verification

Use [setup.md](references/setup.md) for setup and
[operations.md](references/operations.md) for errors, ports, stale schemas, or
optional proxy recovery. Missing tools alone do not prove the editor is stopped.

Confirm live connectivity with a successful read-only Unreal tool call, such as
reading selected actors. An empty selection is a valid result. HTTP reachability,
a proxy status, and a cached tool list are weaker checks; report them separately.
If a call fails, give the exact error and distinguish facts from hypotheses.

## Companion skills

- `create-toolset`: add or extend C++/Python ToolsetRegistry tools.
- `unreal-skill`: create or update a project/plugin Unreal Agent Skill.

Report changed objects and assets, actual validation performed, and remaining
limitations. Static inspection is not a successful UE build or runtime test.
