# Events and hooks

Agents should `await` things, not poll them. Events are the difference between a script that reacts and a script that burns tokens on loops.

## Where events come from (best first)

1. **Native events**: webhooks, pub/sub, DevTools events, D-Bus signals, file-system notifications, UI Automation event handlers, game `Subscribe(...)`/message buses.
2. **A hook you add**: patch the narrow method that changes the state you care about and publish an event from it.
3. **A diffing poller**: on a short timer, read the state and compare with the last snapshot. Publish an event per detected change. This needs no patch and works on any readable target.
4. **Frame/screen diffing** for opaque targets: hash regions or run OCR; publish when a region changes or text appears.

Prefer 1 → 2 → 3 → 4. Use 3 as the safe default and upgrade individual events to 2 when latency or accuracy demands it.

## The hub

Every control server owns one `EventHub`:

- `publish(type, data)` assigns a monotonically increasing `seq` and appends to a bounded ring buffer (hundreds of events).
- `since(seq, types)` lets a script catch up on what it missed.
- `wait(types, { from, timeout })` resolves with the first matching event whose `seq > from`, or a timeout result. `from` defaults to *now*, so waiting never returns a stale event.
- Waiters are completed on publish. No busy loops.

See `../templates/node-mcp/hub.mjs` for a complete, tested 40-line implementation.

## Designing event names

- Past-tense or state-change nouns: `cycle_start`, `building_complete`, `dupe_died`, `page_loaded`, `build_failed`.
- Keep payloads small and structured: ids, names, coordinates, counters.
- Include what the script needs to **act on the event** without another read when possible.
- Publish *edges*, not levels: a vital falling below a threshold fires once, then re-arms when it recovers.
- Baseline silently on startup and after a reload (load a save, reconnect, new session): never replay the whole world as events.
- Always allow wildcard `*` and a game/world-reset event so scripts can recover.

## Waiting semantics

Two timeouts, always:

- **Target time** (game seconds, frames, ticks) — the budget that matters for the target's own clock.
- **Wall time** — the budget that protects you from a stalled target or paused clock.

A wait that can hide a paused target is a bug. Report which budget expired.

## Patching safely

- Hook the **narrowest** method; avoid hot paths unless you throttle in the hook.
- Never block the target's main thread from a script. Marshal each primitive onto the target's main thread, let the script wait on its own thread.
- Put reusable patches in one shared library and expose a high-level API/event; downstream integrations consume it instead of patching again.
- Make the hook **fail open**: if the hook throws, the target keeps working and the event is lost, not the program.
- Log one line per installed hook so a missing hook is visible in the target's own log.
- Re-verify after target updates; hooks bind to internals.

## Platform cheat sheet

| Target | Hook / event source |
|---|---|
| Unity / Mono / .NET | Harmony, BepInEx, MelonLoader; reflection + component diffing |
| Native Linux/macOS | `LD_PRELOAD`, Frida, ptrace/eBPF probes |
| Native Windows | Detours, MinHook, ETW, UI Automation events |
| JVM | Java agent, JVMTI, Mixin/Fabric/Forge mods |
| Electron / Chromium | CDP over `--remote-debugging-port`, preload scripts, extensions |
| Android | LSPosed/Xposed, Frida, `uiautomator`/accessibility service, logcat |
| Web pages | MutationObserver via CDP/extension, network events |
| Servers/CLIs | log tailing, `inotify`, exit codes, JSON streaming output |
| Emulators | memory watchpoints, savestate diffing, frame hashing |
