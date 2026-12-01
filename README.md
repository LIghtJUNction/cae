# cae — Control Anything Engineering

**Control any software with code. Two tools, one script, awaitable events.**

[Quick start](#quick-start) · [Install the skill](#install-the-skill) · [The method](#the-method) · [Control ladder](#the-control-ladder) · [When you cannot hook it](#when-you-cannot-hook-it) · [Case studies](#case-studies) · [中文](README.zh-CN.md)

`cae` is an agent skill and reference toolkit for turning **any** program — a game, a desktop app, a web app, a CLI, a device — into something an AI agent can observe and operate with a short script.

Instead of shipping dozens of narrow tools, you expose the target through just two operations — delivered as **MCP tools or as a CLI**, whichever fits your agent:

| Operation | Purpose |
|---|---|
| `search` | Discover files, operations and events of the target |
| `execute` | Run a script that reads state, edits state and **awaits events** |

Observation is **virtual files**. Operation is **editing text**. Time is **`await`**.

## See it in action

```js
// execute
print(cae.read('/state/temp.txt').trim());
cae.edit('/state/thermostat.txt', '<<<<<<< SEARCH\nheater: off\n=======\nheater: on\n>>>>>>> REPLACE');
const r = await cae.waitEvent('target_reached', { timeoutMs: 8000 });
print('event', r.event?.type);
```

The agent writes one program instead of making ten tool calls, and the target stays responsive while the script waits.

## Quick start

Needs Node 18+ (the template has no dependencies).

```bash
git clone https://github.com/LIghtJUNction/cae
cd cae/skills/cae/templates/node-mcp
npm test          # end-to-end MCP smoke test: search, execute, await an event
```

Register the reference server with any MCP client:

```json
{ "mcpServers": { "demo": { "command": "node", "args": ["/path/to/cae/skills/cae/templates/node-mcp/server.mjs"] } } }
```

Or use the same two operations as a CLI (no MCP needed):

```bash
node cli.mjs search
echo "return cae.read('/state/temp.txt')" | node cli.mjs execute -
```

Then replace `adapters/demo.mjs` with an adapter for your own target.

## Install the skill

```bash
npx skills add LIghtJUNction/cae
```

Then ask your agent: *"use cae to control `<software>`"*.

Manual alternative: `git clone https://github.com/LIghtJUNction/cae && ./cae/scripts/install.sh`.

## The method

1. **Pick the target** and what you may do to it.
2. **Choose a rung** on the control ladder (the highest one available).
3. **Hook it**: API, plugin, mod, patch, proxy, accessibility, or emulation.
4. **Listen**: turn state changes into sequenced events (diff polling first, patches when precise).
5. **Expose** state as virtual files and operations as text edits.
6. **Serve** only `search` and `execute` — as an MCP server, a CLI, or both.
7. **Await** events inside scripts, with budgets and timeouts.
8. **Verify** on the real target, from the target's own log.

## The control ladder

| Rung | Technique |
|---|---|
| 0 | Official API / CLI |
| 1 | Extension or plugin system |
| 2 | Mod loader / in-process code |
| 3 | Open protocol |
| 4 | State and files |
| 5 | Interposition (proxy, shim, `LD_PRELOAD`) |
| 6 | Binary patch / compatible reimplementation |
| 7 | Virtualize (emulator, VM, headless) |
| 8 | Perceive and act from outside (accessibility, OCR, [zuse](https://github.com/LIghtJUNction/zuse)-style input) |
| 9 | Physical / HID |
| 10 | Human handoff |

Details: [`control-ladder.md`](skills/cae/references/control-ladder.md).

## When you cannot hook it

Work down the ladder: touch its files and network, instrument from outside, run it in a VM or emulator, drive its accessibility tree, read the screen and send checked input, add a hardware HID, or hand a step to a human. Every route ends in the same `search` + `execute` surface. See [`no-hook-playbook.md`](skills/cae/references/no-hook-playbook.md).

Control only what you own or are authorized to control; respect terms of service, anti-cheat and DRM.

## Case studies

- **[OniMcp](skills/cae/references/case-study-onimcp.md)** — a Unity game with dozens of tools reduced to one `code_mode` script tool with awaitable events.
- **[zuse](https://github.com/LIghtJUNction/zuse)** — bounded scripts with explicit effects for controlling desktop software; the same idea from the outside.

## Layout

```
skills/cae/
  SKILL.md              skill entry
  references/           ladder, events, virtual files, search/execute, code mode, verification, no-hook
  templates/node-mcp/   tested dependency-free MCP server + CLI (search + execute + events)
scripts/install.sh      link the skill into agent skill directories
```

## Development

```bash
cd skills/cae/templates/node-mcp && npm test
```

CI runs the same test and checks the skill frontmatter.

## License

MIT
