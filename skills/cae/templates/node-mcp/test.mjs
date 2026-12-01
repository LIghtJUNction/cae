// Smoke test: drive the MCP server over stdio and await a real event.
import { spawn } from "node:child_process";
import assert from "node:assert/strict";
import readline from "node:readline";

const child = spawn(process.execPath, [new URL("./server.mjs", import.meta.url).pathname], { stdio: ["pipe", "pipe", "inherit"] });
const pending = new Map();
let nextId = 1;
readline.createInterface({ input: child.stdout }).on("line", (l) => {
  const msg = JSON.parse(l);
  pending.get(msg.id)?.(msg);
});
const rpc = (method, params) => new Promise((resolve) => {
  const id = nextId++;
  pending.set(id, resolve);
  child.stdin.write(JSON.stringify({ jsonrpc: "2.0", id, method, params }) + "\n");
});
const call = async (name, args) => JSON.parse((await rpc("tools/call", { name, arguments: args })).result.content[0].text);

try {
  await rpc("initialize", { protocolVersion: "2025-06-18" });
  const list = (await rpc("tools/list")).result.tools.map((t) => t.name);
  assert.deepEqual(list, ["search", "execute"]);

  const found = await call("search", { query: "thermostat" });
  assert.ok(found.files.includes("/state/thermostat.txt"));

  const run = await call("execute", {
    timeoutMs: 10000,
    code: `
      print(cae.read('/state/temp.txt').trim());
      cae.edit('/state/thermostat.txt', '<<<<<<< SEARCH\\nheater: off\\n=======\\nheater: on\\n>>>>>>> REPLACE');
      const r = await cae.waitEvent('target_reached', { timeoutMs: 8000 });
      print('event', r.event?.type);
      return r.event?.temp;
    `,
  });
  assert.equal(run.ok, true, JSON.stringify(run));
  assert.ok(run.result >= 20);
  assert.match(run.output, /event target_reached/);

  const bad = await call("execute", { code: "cae.edit('/state/temp.txt', 'x')" });
  assert.equal(bad.ok, false);
  console.log("ok");
} finally {
  child.kill();
}
