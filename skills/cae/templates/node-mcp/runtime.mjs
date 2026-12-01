// Code mode runtime: runs agent-written JavaScript against an adapter + hub.
import vm from "node:vm";

export function search(adapter, hub, query = "") {
  const q = String(query).toLowerCase();
  const hit = (s) => !q || s.toLowerCase().includes(q);
  return {
    target: adapter.name,
    docs: adapter.docs,
    files: adapter.ls().filter(hit),
    operations: Object.keys(adapter.ops ?? {}).filter(hit),
    events: adapter.events.filter(hit),
    api: ["read(path)", "ls()", "edit(path, patch)", "call(op, args)", "waitEvent(types, {timeoutMs})",
      "events(sinceSeq, types)", "until(predicate, {everyMs, timeoutMs})", "sleep(ms)", "print(...)"].filter(hit),
    seq: hub.seq,
  };
}

export async function execute(adapter, hub, code, { timeoutMs = 30000 } = {}) {
  const out = [];
  const api = {
    read: (p) => adapter.read(p),
    ls: () => adapter.ls(),
    edit: (p, patch) => adapter.edit(p, patch),
    call: (op, args) => {
      if (!adapter.ops?.[op]) throw new Error(`unknown operation: ${op}`);
      return adapter.ops[op](args ?? {});
    },
    waitEvent: (types, opts) => hub.wait([].concat(types ?? "*"), opts),
    events: (since, types) => hub.since(since, types),
    seq: () => hub.seq,
    until: async (predicate, { everyMs = 100, timeoutMs: limit = 10000 } = {}) => {
      const end = Date.now() + limit;
      while (Date.now() < end) {
        if (await predicate()) return { ok: true };
        await new Promise((r) => setTimeout(r, everyMs));
      }
      return { ok: false, timeout: true };
    },
    sleep: (ms) => new Promise((r) => setTimeout(r, ms)),
  };
  const sandbox = vm.createContext({
    cae: api,
    print: (...a) => out.push(a.map((x) => (typeof x === "string" ? x : JSON.stringify(x))).join(" ")),
    Math, JSON, Date, Promise, Number, String, Array, Object,
  });
  let timer;
  try {
    const fn = vm.runInContext(`(async () => {\n${code}\n})`, sandbox, { timeout: 1000 });
    const result = await Promise.race([
      fn(),
      new Promise((_, rej) => { timer = setTimeout(() => rej(new Error(`script exceeded ${timeoutMs} ms`)), timeoutMs); }),
    ]);
    return { ok: true, output: out.join("\n"), result: result === undefined ? null : result };
  } catch (error) {
    return { ok: false, output: out.join("\n"), error: String(error?.message ?? error) };
  } finally {
    clearTimeout(timer);
  }
}
