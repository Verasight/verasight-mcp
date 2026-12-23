import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { createDataStore } from "../src/data/store.js";
import { createHttpHandler } from "../src/http/app.js";
import {
  lintPluginAndTools,
  type ToolMetadataItem,
} from "../src/plugin/policy-lint.js";
import { SERVER_INSTRUCTIONS } from "../src/tools/register.js";

describe("OpenAI and Anthropic directory policy linter", () => {
  it("passes live plugin/plugin.json and all registered MCP tools against directory constraints", async () => {
    const manifestPath = path.resolve(process.cwd(), "plugin/plugin.json");
    const rawManifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));

    // Introspect registered tools through real MCP tools/list endpoint
    const store = createDataStore({
      fetcher: (async () => new Response("{}", { status: 200 })) as typeof fetch,
    });
    const handler = createHttpHandler({ store });
    const res = await handler(
      new Request("https://mcp.data.verasight.io/mcp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json, text/event-stream",
        },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: 1,
          method: "tools/list",
          params: {},
        }),
      }),
    );
    const rpc = (await res.json()) as {
      result: { tools: ToolMetadataItem[] };
    };

    const result = lintPluginAndTools(
      rawManifest,
      rpc.result.tools,
      SERVER_INSTRUCTIONS,
    );
    expect(result.errors).toEqual([]);
    expect(result.passed).toBe(true);
    expect(result.counts.openaiSubtitle).toBeLessThanOrEqual(30);
    expect(result.counts.positiveTestCases).toBe(5);
    expect(result.counts.negativeTestCases).toBe(3);
    expect(result.counts.toolCount).toBe(4);
  });

  it("rejects pricing mentions, oversized subtitles, or missing tool annotations", () => {
    const manifestPath = path.resolve(process.cwd(), "plugin/plugin.json");
    const badManifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
    badManifest.openai_directory.subtitle =
      "This subtitle is definitely longer than thirty characters";
    badManifest.claude_directory.one_liner =
      "World's best survey tool with transparent pricing starting at $2.";

    const result = lintPluginAndTools(
      badManifest,
      [
        {
          name: "search_findings",
          title: "Search",
          description: "Search findings",
          annotations: { readOnlyHint: true },
        },
      ],
      SERVER_INSTRUCTIONS,
    );

    expect(result.passed).toBe(false);
    expect(result.errors.length).toBeGreaterThanOrEqual(1);
  });
});
