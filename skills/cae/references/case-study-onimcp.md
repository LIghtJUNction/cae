# Case study: OniMcp (Oxygen Not Included)

[OniMods](https://github.com/LIghtJUNction/OniMods) applied this method to a Unity/Mono game with a mod loader. It started with dozens of MCP tools and ended with one script tool.

## What changed

| Before | After |
|---|---|
| Dozens of tools with large parameter schemas | One `code_mode` tool; operations discoverable through `oni.tools()` |
| Poll-and-screenshot style waiting | `await oni.waitEvent(...)` on a sequenced event hub |
| Coordinates in tool arguments | Text map files and SEARCH/REPLACE patches |
| Legacy tool names still addressable | Hidden but reachable via `oni.call`, with an environment switch to restore the old list |

## Layers used

- **Rung 1/2** — a Harmony/Jlib mod loads inside the game.
- **Rung 4** — the world and colony are exposed as virtual files (`/active/map/viewport.md`, `/active/colony/status.oni`).
- **Events by diffing** — a MonoBehaviour poller diffs cycle, day/night, notifications, red alert, duplicant list and vitals, completed buildings and research every 0.25 s. No new game patches were needed.
- **Embedded Jint** runs the script on a worker thread; each primitive is marshalled to Unity's main thread. Handlers that complete later return a deferred result the worker waits on.

## Lessons that generalise

- Marshal every primitive to the main thread; wait on the worker.
- Add events by state diffing first; patch only when you need precision.
- One shared patch library; consumers use its API instead of patching again.
- Merge embedded dependencies into the mod assembly (ILRepack) so the mod stays a single deployable.
- Give scripts discovery (`tools()`), not memorised tool lists.
- Keep a loud emergency switch (`ONIMCP_LEGACY_TOOLS=1`) instead of silent fallbacks.
- Verify against the game's log. Report host tests and live runs separately.
