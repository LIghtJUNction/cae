# Code mode that can `await`

## Semantics

- The script body is an **async function**. `await` works; `return` yields the result.
- Primitives that wait (`waitEvent`, `sleep`, `until`) suspend **the script**, not the target. The target keeps running (or is stepped, if you choose).
- Provide a *run* option for targets with a clock you control (games, simulators): `waitEvent(types, { run: true })` resumes the target, waits, then pauses again, so scripts stay deterministic.
- Use two budgets: target time and wall time. Return `{ event: null, timeout: 'game' | 'wall' }` rather than throwing.
- Offer `since(seq)` so a script that did other work can catch up on events it missed.

## Minimal primitive set

| Primitive | Purpose |
|---|---|
| `read(path)`, `ls(path)`, `grep(pattern, path)` | observe |
| `edit(path, patch, { confirm })` | act (preview or confirm) |
| `call(op, args)` | non-text operations |
| `waitEvent(types, opts)` | await target events |
| `events.since(seq, types)` / `events.seq()` | catch up |
| `sleep(seconds)` / `until(predicate, opts)` | advance time / wait for a condition |
| `tools()` / `tools(name)` | discover operations |
| `calc.*`, `element(name)` | target-specific pure helpers |
| `print(...)` | output |

Keep typed shortcuts (`dig`, `build`, `click`) as thin wrappers over `edit`/`call`, never a second surface.

## Patterns

Option names follow the target's clock (`maxGameSeconds` for a game, `timeoutMs` in the Node template); the shapes are the same.

**Act, then await completion**

```js
cae.edit('/orders.txt', patch);
const done = await cae.waitEvent('orders_complete', { maxGameSeconds: 60 });
return done.event ? 'done' : done.timeout;
```

**React to the first of several events**

```js
const r = await cae.waitEvent(['dupe_died', 'red_alert_on', 'cycle_start']);
```

**Wait for a condition without events**

```js
const ok = await cae.until(() => cae.read('/state/temp.txt').includes('temp: 20'), { everyMs: 100, timeoutMs: 10000 });
```

**Supervisor loop**

```js
let seq = cae.events.seq();
while (true) {
  const r = await cae.waitEvent('*', { from: seq, maxGameSeconds: 300 });
  if (!r.event) break;
  seq = r.event.seq;
  if (r.event.type === 'dupe_suffocating') await rescue(r.event.name);
}
```

## Engine implementation notes

- With an interpreter that has no real async I/O (e.g. Jint), implement waiting primitives as **blocking host functions** on a worker thread. The script's `await` over plain values resolves immediately; the host call blocks. Result: `await` works and the engine needs no event loop.
- With V8/Node, make waiting primitives return Promises and race the script against a timer for the time budget.
- Budgets: wall time, statement count, recursion depth, primitive-call count, output size.
- Return values: JSON-encode; print a truncation notice instead of silently clipping.

## Safety posture

Code mode gives an agent a lot of leverage. Therefore: scripts run in an isolated engine with only your API; destructive primitives require explicit confirmation; the loop *pause → observe → plan → act → short run → pause → verify* is the default rhythm; and the human can always stop the target.
