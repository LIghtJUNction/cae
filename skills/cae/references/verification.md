# Verification: close the evidence loop

A control system is only as good as the evidence that it works on the **real** target.

## Report four things separately

1. **Builds / host tests** — compiles, unit tests, protocol conformance (the Node template's `npm test`).
2. **Source contracts** — the code does what you claim, read by a reviewer.
3. **Reference runs** — a simulator or fixture target.
4. **Real-target runs** — the actual software, with logs.

Never let (1)–(3) stand in for (4).

## Loop

```
change → build → deploy → run target → read the target's own log → fix
```

- Read the **target's log**, not just your tool's result. Hooks that failed to install, mappings that were rejected, and exceptions on the main thread show up there.
- Errors are inputs, not reasons to stop. Fix the cause and re-run the same scenario.
- Do not hide a missing feature behind a flag or a silent fallback. If the option is on but the pipeline is not wired, say so.

## Acceptance checks for a new control surface

- [ ] `search` lists every file, operation and event.
- [ ] A read returns real data from the live target.
- [ ] A write changes the target and the next read shows it.
- [ ] A rejected write fails loudly with a useful message.
- [ ] An awaited event fires on a real change, and times out cleanly when nothing happens.
- [ ] Script budgets stop a runaway loop.
- [ ] The target stays responsive while a script waits.
- [ ] After a reload/restart, events baseline silently and scripts recover.

## Safety

- Pause or snapshot before irreversible experiments.
- Prefer previews. Confirm destructive batches with the user.
- Keep credentials in ignored files or the OS keychain; never print them.
