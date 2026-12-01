# The control ladder

Walk from the top. Stop at the first rung that gives you a reliable read **and** write. Higher rungs are faster, more exact and usually give events; lower rungs are more universal but blind and slow. Combine rungs: hook for events, files for state, input as a last mile.

| # | Rung | Typical tools | Read | Write | Events |
|---|------|---------------|------|-------|--------|
| 0 | **Official API / SDK / CLI / RPC** | REST, gRPC, SDKs, `--json` CLIs, OS services (D-Bus, WMI) | yes | yes | often (webhooks, streams) |
| 1 | **First-class extension system** | VS Code/Chrome extensions, game mod loaders, plugins, userscripts, shell integrations | yes | yes | yes |
| 2 | **In-process injection** | Harmony/BepInEx/MelonLoader (Unity/.NET), Frida, LD_PRELOAD, DLL injection, JVMTI/Java agents, Xposed/LSPosed, Electron preload | total | total | you create them |
| 3 | **Debug / automation protocol** | Chrome DevTools Protocol, DAP, LSP, UI Automation, AT-SPI, AppleScript/JXA, COM, ADB, Selenium/WebDriver, gdb/lldb | wide | wide | usually |
| 4 | **State and files** | save files, SQLite, config, logs, named pipes, shared memory, `/proc`, registry, clipboards | yes | yes (with care) | via file watch/tail |
| 5 | **Interposition** | HTTP(S) proxy (mitmproxy), packet capture, syscall tracing (strace/ptrace/eBPF), serial/USB sniffing | observe | rewrite traffic | yes |
| 6 | **Reimplement or patch the binary** | binary patching, modded builds, reimplementation behind a compatible protocol | total | total | you create them |
| 7 | **Virtualize the whole machine** | emulators, VMs, containers, headless compositors, snapshot/restore | total (memory, screen, devices) | total | you create them |
| 8 | **Perceive and act from outside** | screenshots + OCR/vision, accessibility trees, synthetic keyboard/mouse/touch (e.g. [zuse](https://github.com/LIghtJUNction/zuse)), UI scrapers | pixels / a11y | input | weak: diff frames |
| 9 | **Physical** | USB HID emulation, microcontroller keyboard/mouse, robot arms, capture card + HID, relay boards | camera/capture | actuators | diff frames |
| 10 | **Human handoff** | structured request with exact steps, then await confirmation | human | human | human reply |

## How to decide

1. **Is there an API?** Use it. Stop.
2. **Does it have mods/plugins/scripting?** Write one that exposes the file tree and events. Stop.
3. **Can you load code into the process?** Patch the narrowest hook that gives the state/event you need. Put reusable patches in one shared library.
4. **Does it speak a protocol?** DevTools, UI Automation, AT-SPI, D-Bus, ADB. Prefer *semantic* targets (element ids, accessible names) over coordinates.
5. **Does it persist state?** Read it; write it only when the target is stopped or the format is known safe.
6. **Is it a closed, networked client?** Interpose and observe; rewrite only with authorization.
7. **Is it a closed, local binary with no extension point?** Choose between patching/reimplementing (6), running it in an emulator you control (7), or controlling it from outside (8/9).
8. **Is a person required (login, CAPTCHA, payment, hardware button)?** Hand off (10) with exact steps and wait for confirmation.

## Selection heuristics

- **Determinism beats cleverness.** Prefer the rung where the same script yields the same result.
- **Semantic beats spatial.** Element ids and API objects survive UI changes; pixel coordinates do not.
- **Events beat polling.** If a rung has no events, build them by diffing state (see [events-and-hooks.md](events-and-hooks.md)).
- **Reversible beats powerful.** Prefer rungs you can undo (snapshots, previews, dry-runs).
- **Terms and safety.** Anti-cheat, DRM, ToS and other people's data are constraints, not obstacles. Do not bypass access controls; stay on authorized targets and accounts.

## Probing checklist

Before committing to a rung, run these in minutes, not hours:

- **Read probe:** print one real value from the target (a counter, a title, a log line).
- **Write probe:** change one harmless thing and read it back.
- **Event probe:** make the target do something and see *any* signal you can await.
- **Latency probe:** how long from write to observable effect? This sets your wait budgets.
- **Failure probe:** what does a rejected action look like? You will need it to detect silent failure.
