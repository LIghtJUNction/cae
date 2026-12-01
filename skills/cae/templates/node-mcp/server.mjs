#!/usr/bin/env node
// Dependency-free MCP server (stdio, JSON-RPC) exposing exactly two tools: search and execute.
import readline from "node:readline";
import { EventHub } from "./hub.mjs";
import { createDemoAdapter } from "./adapters/demo.mjs";
import { search, execute } from "./runtime.mjs";

const hub = new EventHub();
const adapter = createDemoAdapter(hub);

const tools = [
  {
    name: "search",
    description: "Discover what can be controlled: virtual files, operations, events and the execute API. Cheap, read-only.",
    inputSchema: { type: "object", properties: { query: { type: "string", description: "Optional filter." } } },
  },
  {
    name: "execute",
    description: "Run JavaScript (async function body) against the target. Observe with cae.read/ls, act with cae.edit/call, " +
      "wait with await cae.waitEvent(types). Use print() and return a value.",
    inputSchema: {
      type: "object",
      properties: { code: { type: "string" }, timeoutMs: { type: "integer" } },
      required: ["code"],
    },
  },
];

const send = (msg) => process.stdout.write(JSON.stringify({ jsonrpc: "2.0", ...msg }) + "\n");
const text = (value, isError = false) => ({
  content: [{ type: "text", text: typeof value === "string" ? value : JSON.stringify(value, null, 2) }],
  isError,
});

async function handle(req) {
  switch (req.method) {
    case "initialize":
      return {
        protocolVersion: req.params?.protocolVersion ?? "2025-06-18",
        capabilities: { tools: {} },
        serverInfo: { name: "cae-node-template", version: "0.1.0" },
      };
    case "tools/list":
      return { tools };
    case "tools/call": {
      const { name, arguments: args = {} } = req.params;
      if (name === "search") return text(search(adapter, hub, args.query));
      if (name === "execute") {
        const r = await execute(adapter, hub, args.code, { timeoutMs: args.timeoutMs });
        return text(r, !r.ok);
      }
      return text(`unknown tool: ${name}`, true);
    }
    case "ping":
      return {};
    default:
      throw Object.assign(new Error(`method not found: ${req.method}`), { code: -32601 });
  }
}

readline.createInterface({ input: process.stdin }).on("line", async (line) => {
  if (!line.trim()) return;
  let req;
  try { req = JSON.parse(line); } catch { return send({ id: null, error: { code: -32700, message: "parse error" } }); }
  if (req.id === undefined) return; // notification
  try {
    send({ id: req.id, result: await handle(req) });
  } catch (e) {
    send({ id: req.id, error: { code: e.code ?? -32603, message: e.message } });
  }
});
