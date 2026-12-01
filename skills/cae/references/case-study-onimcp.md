# Case study: OniMcp — Oxygen Not Included

> Target: a Unity/Mono colony-sim with a mod loader. Result: dozens of MCP tools collapsed into **one** `code_mode` script tool with awaitable events.
> Source: [LIghtJUNction/OniMods](https://github.com/LIghtJUNction/OniMods), `mods/OniMcp`.

This is the method from [SKILL.md](../SKILL.md) applied end to end. Each section maps to a workflow step, and the last section is the honest verification status.

## 1. Target and goal (step 1)

| Question | Answer |
|---|---|
| Controlled | A running colony: map, duplicants, buildings, research, time |
| Agent must see | Terrain/gas/liquid map, vitals, stocks, power, alerts, events |
| Agent may change | Dig, build, wire, priorities, research, movement, game speed |
| Irreversible | Digging into liquid, deconstructing, large edits, adding duplicants |
| Policy | Pause → observe → plan → act → short resume → pause → verify |

## 2. Control layer (step 2)

| Rung | Used? | How |
|---|---|---|
| 0 API | no | The game has none |
| 2 Mod loader | **yes** | Harmony mod inside the game process |
| 4 State and files | **yes** | World and colony exposed as virtual files |
| 8 Perceive and act | fallback | Not needed once in-process |

The mod loader gives the deepest layer: direct reads of `Grid`, `Components` and managers, plus main-thread execution.

## 3. Events (step 4)

A `GameEventHub` runs as a MonoBehaviour poller and diffs state into sequenced events. **No new game patches were required** — that is the safe default from [events-and-hooks.md](events-and-hooks.md).

| Event | Detected by |
|---|---|
| `game_loaded`, `cycle_start`, `day_start`, `night_start` | `Game.Instance` identity, `GameClock` |
| `red_alert_on` / `red_alert_off` | world alert manager |
| `dupe_arrived`, `dupe_died` | live duplicant list diff |
| `dupe_suffocating`, `dupe_low_health`, `dupe_starving` | vital thresholds, **edge-triggered** and re-armed |
| `building_complete`, `research_complete` | completed-building and tech set diffs |
| `notification` | notification manager list diff |

Design choices that generalise:

- The first scan after a load is a **silent baseline**, so a reload never floods scripts.
- Events are edges, not levels.
- Heavy scans (all buildings, all techs) run less often than cheap ones: 1 s base poll, heavy every 5 s. The first version polled every 0.25 s and was throttled after the game felt sluggish.

## 4. Virtual files (step 5)

Observation is reading text; operation is editing text.

- `/active/map/viewport.md` — plain-text map window.
- `/active/colony/status.oni` — colony summary.
- `/active/dupes/index.oni` — duplicant vitals and navigation.

Typed primitives (`oni.dig`, `oni.build`, `oni.wire`, …) wrap the underlying handlers for common actions; `oni.edit` applies SEARCH/REPLACE text edits to the virtual files.

## 5. One tool instead of dozens (step 6)

| Before | After |
|---|---|
| Dozens of tools with large schemas | **`code_mode`** only on the public surface |
| Poll and re-screenshot to wait | `await oni.waitEvent(['cycle_start'], opts)` |
| Coordinates repeated in every call | Scripts keep variables and loops |
| Legacy tool names addressable | Hidden, still callable through `oni.call(name, args)` |
| — | `oni.tools()` for discovery, `ONIMCP_LEGACY_TOOLS=1` as an explicit emergency switch |

```js
// code_mode
await oni.pause();
const d = await oni.dashboard();
await oni.dig(10, 20, 14, 24);
// waitEvent resumes the game, then pauses it again when it returns
const e = await oni.waitEvent(['building_complete', 'dupe_suffocating'], { maxGameSeconds: 120 });
return { event: e.event?.type };
```

## 6. Runtime design (step 7)

- **Engine**: embedded Jint (ES2020) running on a worker thread.
- **Main-thread marshalling**: every primitive crosses to Unity's main thread through `MainThreadBridge.Invoke`; the worker blocks, the game does not.
- **`await` without an event loop**: host functions block the worker, so awaited calls resolve synchronously; Jint's promise unwrapping runs continuations itself.
- **Deferred results**: handlers that finish later return a deferred MCP result the worker waits on.
- **Budgets**: default 300 s, max 1800 s per script; each primitive call has a 30 s main-thread timeout.
- **Packaging**: Jint and Acornima are merged into the mod DLL with ILRepack (`Union="true"` to resolve duplicate polyfill types).

## 7. Lessons that generalise

1. Marshal every primitive onto the target's main thread and wait on the worker.
2. Start with diff-polled events; add patches only where precision demands it, and put patches in one shared library.
3. Provide discovery (`tools()`) instead of requiring memorised tool lists.
4. Pass plain strings across the script/host boundary (arrays of objects broke Jint host delegates).
5. Check what the target's runtime actually provides (the game's Unity `mscorlib` lacked `DateTime.UtcNow`; use `Stopwatch`).
6. Keep an explicit emergency switch rather than silent fallbacks.
7. Throttle your own observers; a poller is a cost on the target's main thread.
8. Keep the safety loop (pause → observe → plan → act → verify) in the agent's skill, not just in prose.

## 8. Verification status (step 8)

Reported separately, as [verification.md](verification.md) requires.

| Level | Result |
|---|---|
| Host build | Builds; the mod DLL deploys |
| Standalone engine test | The JS prelude runs under a standalone Jint harness |
| Real target, **verified** | Mod loads; `tools/list` exposes only `code_mode`; `oni.tools()` returns the primitive catalog; `oni.call('game_control', …)` starts a save load that reports `loaded: true` |
| Real target, **not yet verified** | `oni.dashboard()`, `oni.waitEvent` and the event hub on a loaded colony; effect of the 1 s throttle on perceived lag (the throttled build was not deployed to the running game) |

Do not treat the unverified rows as working until a run against the loaded colony and `Player.log` confirms them.

## Reuse checklist

- [ ] Rung chosen and justified
- [ ] Events baselined silently and edge-triggered
- [ ] Observation is files; operations are text edits
- [ ] Only `search` + `execute` (or one script tool) on the public surface
- [ ] Main-thread marshalling and script budgets
- [ ] Reported host tests and live runs separately
