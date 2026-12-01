---
name: cae
description: Control Anything Engineering. Use when the user wants an agent to control, automate, instrument or extend any software or device — apps, games, browsers, servers, embedded or hardware targets. Picks the deepest viable control layer (API, mod/plugin, in-process hook, protocol, file/state, accessibility, vision, synthetic input, human handoff), exposes it through two operations (search, execute) as an MCP server or a CLI, and makes the script runtime await game/app events. Also use for patching or modding software to expose events, and for designing code-mode tools.
---

# CAE — Control Anything Engineering

Turn a target (any software or device) into something an agent controls by writing code. The finished product is **two operations, delivered as an MCP server or a CLI** (or both; pick what the user's agent supports):

- `search` — discover what exists: virtual files, operations, events, docs. Cheap and read-only.
- `execute` — run agent-written JavaScript (code mode) with `await` on real events.

Observation is a **virtual file tree**. Action is **editing text**. Time is **events you can await**. Do not ship dozens of tools.

## Workflow

1. **Name the target and the goal.** What is controlled, what must the agent see, what may it change, what is irreversible.
2. **Pick the control layer.** Walk the ladder in [control-ladder.md](references/control-ladder.md) from the top and stop at the first layer that works. Prefer deeper layers: they are faster, more precise and give events.
3. **Probe before building.** Prove one read and one write on the chosen layer (a log line, a file read, one RPC) before designing anything.
4. **Expose events.** Find or create signals — see [events-and-hooks.md](references/events-and-hooks.md). If you cannot patch, diff state on a timer into a sequenced event hub.
5. **Model the target as files.** Reads become paths, writes become SEARCH/REPLACE or key/value text edits — see [virtual-files.md](references/virtual-files.md).
6. **Build the two tools.** Follow [search-execute-mcp.md](references/search-execute-mcp.md); start from `templates/node-mcp` next to this skill (`server.mjs` for MCP, `cli.mjs` for `search` / `execute` subcommands).
7. **Make `execute` await.** Primitives block the script, not the target — see [code-mode.md](references/code-mode.md).
8. **Close the evidence loop.** Run against the real target, read its logs, fix, repeat. See [verification.md](references/verification.md).
9. **If hooking is impossible**, use [no-hook-playbook.md](references/no-hook-playbook.md).

## Rules

- Act, then verify with a fresh read. A command being accepted is not the same as it taking effect.
- Never claim a feature works until it ran against the real target. Report host tests, reference builds and live runs separately.
- Surface failures immediately; never hide a failed build, rejected mapping or missing hook behind a flag.
- Keep irreversible actions behind explicit user authorization; preview first, confirm second.
- Put shared patches in one shared library and expose a high-level API; do not let every integration patch the target on its own.
- Keep secrets out of scripts, logs and the repository.
- Minimise the surface: two tools, one script language, one file tree, one event hub.

## Install and verify the reference server

```sh
cd <skill-dir>/templates/node-mcp && npm test
```

A passing run prints `ok` after driving `search`, `execute` and an awaited event through real MCP stdio.
