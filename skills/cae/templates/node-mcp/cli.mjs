#!/usr/bin/env node
// Same two operations as the MCP server, as a CLI: `cli.mjs search [query]` and `cli.mjs execute <code|->`.
import { EventHub } from "./hub.mjs";
import { createDemoAdapter } from "./adapters/demo.mjs";
import { search, execute } from "./runtime.mjs";

const [cmd, ...rest] = process.argv.slice(2);
const hub = new EventHub();
const adapter = createDemoAdapter(hub);

async function readStdin() {
  const chunks = [];
  for await (const c of process.stdin) chunks.push(c);
  return Buffer.concat(chunks).toString();
}

if (cmd === "search") {
  const r = search(adapter, hub, rest.join(" "));
  console.log(typeof r === "string" ? r : JSON.stringify(r, null, 2));
} else if (cmd === "execute") {
  const code = rest[0] === "-" || rest.length === 0 ? await readStdin() : rest.join(" ");
  const r = await execute(adapter, hub, code);
  console.log(JSON.stringify(r, null, 2));
  process.exit(r.ok ? 0 : 1);
} else {
  console.error("usage: cli.mjs search [query] | execute <code|->");
  process.exit(2);
}
process.exit(0);
