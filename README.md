<p align="center">
  <img src="assets/logo.svg" width="300" alt="cae">
</p>

<h1 align="center">Control Anything Engineering</h1>

<!-- readmeter:views -->
![README](https://github.com/LIghtJUNction/gh-readmeter/releases/download/portfolio-readmeters/repo-1479679925.gif)![README views (estimated)](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fapi.github.com%2Frepos%2FLIghtJUNction%2Fgh-readmeter%2Freleases%2Fassets%2F872112238&query=%24.download_count&label=README%20%E6%9F%A5%E7%9C%8B%E6%AC%A1%E6%95%B0%EF%BC%88%E4%BC%B0%E7%AE%97%EF%BC%89&style=flat-square&labelColor=24292f&color=087f70)
<!-- /readmeter:views -->

<p align="center"><b>Control any software with code. Two tools, one script, awaitable events.</b></p>

<p align="center">
  <a href="https://github.com/LIghtJUNction/cae/releases"><img src="https://img.shields.io/github/v/release/LIghtJUNction/cae?style=flat-square&color=6366f1" alt="release"></a>
  <a href="https://github.com/LIghtJUNction/cae/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/LIghtJUNction/cae/ci.yml?branch=main&style=flat-square&label=CI" alt="CI"></a>
  <a href="LICENSE"><img src="https://img.shields.io/github/license/LIghtJUNction/cae?style=flat-square&color=06b6d4" alt="license"></a>
  <a href="https://github.com/LIghtJUNction/cae/stargazers"><img src="https://img.shields.io/github/stars/LIghtJUNction/cae?style=flat-square&color=f59e0b" alt="stars"></a>
  <a href="https://github.com/LIghtJUNction/cae/commits/main"><img src="https://img.shields.io/github/last-commit/LIghtJUNction/cae?style=flat-square" alt="last commit"></a>
  <img src="https://img.shields.io/badge/node-%E2%89%A520-339933?style=flat-square&logo=node.js&logoColor=white" alt="node">
  <img src="https://img.shields.io/badge/MCP-search%20%2B%20execute-6366f1?style=flat-square" alt="MCP">
  <img src="https://img.shields.io/badge/agent%20skill-npx%20skills-000?style=flat-square" alt="agent skill">
  <img src="https://img.shields.io/badge/dependencies-0-brightgreen?style=flat-square" alt="zero dependencies">
  <img src="https://img.shields.io/badge/PRs-welcome-brightgreen?style=flat-square" alt="PRs welcome">
</p>

<p align="center">
  <a href="#quick-start">Quick start</a> ·
  <a href="#install-the-skill">Install the skill</a> ·
  <a href="#the-method">The method</a> ·
  <a href="#the-control-ladder">Control ladder</a> ·
  <a href="#when-you-cannot-hook-it">When you cannot hook it</a> ·
  <a href="#case-studies">Case studies</a> ·
  <a href="README.zh-CN.md">中文</a>
</p>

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
