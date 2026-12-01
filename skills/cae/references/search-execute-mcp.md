# The two-tool MCP surface: `search` and `execute`

Dozens of tools make the model choose, parse schemas and spend tokens. Two tools make it **program**.

## `search`

Read-only discovery. Input: an optional free-text `query`. Output (compact JSON):

- `target`, `docs`: what is connected and a short how-to.
- `files`: the virtual file paths matching the query.
- `operations`: named primitives with one-line descriptions; `search(name)` returns the full parameter schema.
- `events`: event names and payload shapes.
- `api`: the signatures available inside `execute`.

`search` is the only place documentation lives at runtime, so the tool list stays two entries long.

## `execute`

Input: `code` (an async function body), optional `timeoutMs`. Output: printed lines, a JSON-encoded return value, and an error with the script line on failure.

```js
const before = cae.read('/state/temp.txt');
cae.edit('/state/thermostat.txt', patch);
const r = await cae.waitEvent('target_reached', { timeoutMs: 8000 });
return r.event ?? 'timed out';
```

Required behaviours:

- **Sandboxed**: no filesystem, network or process access except what the API gives. A time budget, a primitive-call budget and an output cap.
- **One script at a time** per target, unless the target is explicitly multi-session.
- **Primitive errors throw** into the script, so `try/catch` works.
- **Every call is attributed**: scripts carry a short task description that you can show in the target's UI.
- **Honest results**: return structured errors; never swallow them.

## Wire details (MCP)

- Transport: stdio for local targets; Streamable HTTP for remote or already-running processes.
- Methods: `initialize`, `tools/list`, `tools/call`. Nothing else is required.
- Long scripts: return a deferred result and complete it from the worker when the script ends, so the HTTP request stays open without blocking the target's main loop.
- Authentication: a shared token header for HTTP; bind to loopback by default.

## Threading model

The script runs on a **worker thread**. Each primitive is **marshalled to the target's main thread** (if it has one), executed, and its result handed back. Waiting primitives block only the worker. This is what lets `await cae.waitEvent(...)` coexist with a game loop or a UI thread.

## Reference implementation

`../templates/node-mcp` implements all of the above in ~250 dependency-free lines (`server.mjs`, `runtime.mjs`, `hub.mjs`, `adapters/demo.mjs`) with an end-to-end test:

```sh
cd templates/node-mcp && npm test
# register with a client:
#   command: node  args: ["<abs-path>/templates/node-mcp/server.mjs"]
```

Replace `adapters/demo.mjs` with your target's adapter (files, edit, ops, events).

## Language choice

JavaScript is the default: every model writes it, `async/await` is native, and mature embeddable engines exist (Node `vm`, QuickJS, Jint for .NET, Rhino/GraalJS for the JVM, V8 for C++). Python or Lua are fine if the target already embeds them. Prefer one language across targets. Compare [zuse scripts](https://github.com/LIghtJUNction/zuse) for desktop input programs: the idea is the same — a small, checked program instead of a pile of tool calls.

## CLI form

The same two operations work as subcommands: `tool search [query]` and `tool execute <code|->` (script on stdin, JSON result on stdout, non-zero exit on failure). Choose CLI when the agent has a shell and the target is stateless between calls or runs a daemon the CLI talks to; choose MCP when the host manages long-lived sessions. `templates/node-mcp/cli.mjs` is a minimal example.
