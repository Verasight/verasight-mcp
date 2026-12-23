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
  it("passes live Agent Plugins manifests, icons, and registered MCP tools", async () => {
    const pluginDir = path.resolve(process.cwd(), "plugin");
    const rawPlugin = JSON.parse(
      fs.readFileSync(path.join(pluginDir, "plugin.json"), "utf8"),
    );
    const rawMcp = JSON.parse(
      fs.readFileSync(path.join(pluginDir, "mcp.json"), "utf8"),
    );
    const rawClaude = JSON.parse(
      fs.readFileSync(path.join(pluginDir, "claude-directory.json"), "utf8"),
    );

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

    const result = lintPluginAndTools({
      pluginManifest: rawPlugin,
      mcpManifest: rawMcp,
      claudeDirectory: rawClaude,
      tools: rpc.result.tools,
      serverInstructions: SERVER_INSTRUCTIONS,
      pluginBaseDir: pluginDir,
    });

    expect(result.errors).toEqual([]);
    expect(result.passed).toBe(true);
    expect(result.counts.openaiName).toBeLessThanOrEqual(30);
    expect(result.counts.openaiSubtitle).toBeLessThanOrEqual(30);
    expect(result.counts.positiveTestCases).toBe(5);
    expect(result.counts.negativeTestCases).toBe(3);
    expect(result.counts.mcpServerCount).toBe(1);
    expect(result.counts.toolCount).toBe(4);
  });

  it("rejects pricing mentions, oversized subtitles, bad categories, missing icons, or missing tool annotations", () => {
    const pluginDir = path.resolve(process.cwd(), "plugin");
    const badPlugin = JSON.parse(
      fs.readFileSync(path.join(pluginDir, "plugin.json"), "utf8"),
    );
    const badMcp = JSON.parse(
      fs.readFileSync(path.join(pluginDir, "mcp.json"), "utf8"),
    );
    const badClaude = JSON.parse(
      fs.readFileSync(path.join(pluginDir, "claude-directory.json"), "utf8"),
    );

    badPlugin.extensions["com.openai"].interface.shortDescription =
      "This subtitle is definitely longer than thirty characters";
    badPlugin.extensions["com.openai"].interface.category = "Not A Real Category";
    badPlugin.extensions["com.openai"].interface.logo = "./assets/missing-logo.png";
    badClaude.one_liner =
      "World's best survey tool with transparent pricing starting at $2.";
    badMcp.mcpServers["verasight-data-library"].extensions["com.openai"].auth.type =
      "api_key";

    const result = lintPluginAndTools({
      pluginManifest: badPlugin,
      mcpManifest: badMcp,
      claudeDirectory: badClaude,
      tools: [
        {
          name: "search_findings",
          title: "Search",
          description: "Search findings",
          annotations: { readOnlyHint: true },
        },
      ],
      serverInstructions: SERVER_INSTRUCTIONS,
      pluginBaseDir: pluginDir,
    });

    expect(result.passed).toBe(false);
    expect(result.errors.length).toBeGreaterThanOrEqual(4);
  });
});
