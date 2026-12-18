import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { MongoClient } from "mongodb";
import type { Row } from "../../shared/data.ts";
import { forecasts } from "../../shared/modules.ts";
const client = new MongoClient(
  process.env.MONGODB_URI || "mongodb://127.0.0.1:27187",
);
const col = client
  .db(process.env.CRM_DB || "svm_crm")
  .collection<{ _id: string; rows: Row[] }>("workspaces");
const server = new McpServer({ name: "svc-crm", version: "1.0.0" });
for (const [tool, description] of [
  ["record_counts", "Get record totals by module in the SVC local workspace"],
  [
    "sales_forecast",
    "Get weighted open deal values by month in the SVC local workspace",
  ],
]) {
  server.registerTool(
    tool,
    { description, annotations: { readOnlyHint: true } },
    async () => {
      const data = await col.findOne({ _id: "solo" });
      if (!data) throw Error("Local workspace unavailable");
      const output: Record<string, number> = {};
      if (tool === "record_counts")
        for (const r of data.rows) output[r.type] = (output[r.type] || 0) + 1;
      else
        for (const r of forecasts(data.rows)) {
          const month = r.date.slice(0, 7);
          output[month] = (output[month] || 0) + r.expected;
        }
      return { content: [{ type: "text", text: JSON.stringify(output) }] };
    },
  );
}
await server.connect(new StdioServerTransport());
process.stdin.on("end", () => void client.close());
