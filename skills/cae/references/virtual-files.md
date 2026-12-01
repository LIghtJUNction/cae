# Virtual files: observe by reading, act by editing

The target becomes a small file tree. An agent already knows how to read, grep and patch text, so give it exactly that.

## Observation

Expose **small, composable** read-only files:

```
/active/colony/status.oni      # one-screen summary
/active/map/viewport.md        # a text map (glyph legend included)
/active/dupes/index.oni        # per-entity vitals and status
/active/diagnostics/log.txt    # recent target log
```

Rules:

- Default views are compact (≈ one screen). Expansion is explicit (`format=full`, a zoom path, a range).
- Self-describing: every file ends with a legend and **next reads** ("see /dupes/ada.oni").
- Stable ordering and stable ids, so diffs are meaningful and scripts can compare snapshots.
- `ls` and `grep`/`search` work on the tree. A script finds things the way a developer does.
- Reads never mutate. Reads are cheap enough to run every few seconds.

## Action

Writes are **edits to text**:

- Prefer **SEARCH/REPLACE** blocks: the agent proves what it saw before changing it, so stale reads fail loudly.

```
<<<<<<< SEARCH
heater: off
=======
heater: on
>>>>>>> REPLACE
```

- For maps and grids: the replacement is a changed glyph (`#` → `.` means dig). Parse intent from the diff.
- Support `preview` (returns the plan without effect) and `confirm`. Default to confirm for reversible actions and preview for destructive ones.
- Return what was **accepted**, not what **happened**. Acceptance is a receipt; completion arrives as an event.
- Batch edits in one patch with an explicit `allowPartial` when atomic rollback is impossible.

## Operations that are not text

Keep a small `call(op, args)` escape hatch for things text cannot express (save, load, screenshot, restart, authenticate). List every operation with a description and parameter schema through `search`, so the agent can discover it instead of guessing.

## Verify with a fresh read

The loop is: **read → edit → await event → read**. Never assume.

## Write safety

- Refuse writes outside an explicit writable prefix (e.g. `/active/`).
- Reject coordinate or id edits that were not produced by a read in the same session when the target changes quickly.
- Guard dangerous batches (digging into liquid, deleting data, sending messages) with domain-specific checks and explicit user authorization.
