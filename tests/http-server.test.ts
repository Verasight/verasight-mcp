import { describe, expect, it } from "vitest";
import { createDataStore } from "../src/data/store.js";
import { createHttpHandler } from "../src/http/app.js";

const MINI_MANIFEST = {
  schema_version: "site-output.v1",
  site_url: "https://data.verasight.io",
  generated_at: "2026-12-16T18:02:10.328Z",
  artifact_type: "site_output_manifest",
  source_wave_ids: ["2026-273"],
  summary: {
    category_count: 1,
    featured_topic_count: 0,
    standalone_question_count: 1,
    page_count: 1,
  },
  categories: [{ name: "Health", label: "Health", slug: "health" }],
  pages: {
    featured_topics: [],
    standalone_questions: [
      {
        page_kind: "standalone_question",
        template: "question_readout",
        slug: "sample-health-q",
        route: "/health/sample-health-q",
        url: "https://data.verasight.io/health/sample-health-q/",
        markdown_url:
          "https://data.verasight.io/health/sample-health-q/index.html.md",
        category: "Health",
        category_label: "Health",
        category_slug: "health",
        title: "Most Americans would carry Narcan if trained",
        dek: "Among U.S. adults, 62.0% say they would carry naloxone if given free training.",
        summary: ["62.0% would carry naloxone."],
        tags: {
          page_kind: "standalone_question",
          template: "question_readout",
          category: "Health",
          category_label: "Health",
          category_slug: "health",
          url_slug: "sample-health-q",
          response_mode: "single_choice",
          rendered_wave_id: "2026-273",
          source_wave_ids: ["2026-273"],
          question_count: 1,
          evidence_count: 1,
        },
        source_question_ids: ["2026-273_q1"],
        source_questions: [
          {
            question_id: "2026-273_q1",
            source_wave_id: "2026-273",
            source_question_id: "2026-273_q1",
            title: "Would you carry naloxone (Narcan) if given free training?",
            context: null,
            canonical_url: "https://reports.verasight.io/r/apha-2026#q-1",
            source_status: "linked",
            methodology: {
              field_dates: { start: "2026-11-23", end: "2026-12-02" },
              base_n: 1000,
              margin_of_error: "+/- 3.4%",
              module_name: "APHA",
            },
            options: [
              { label: "Yes", weighted_share: 0.62, unweighted_n: 620 },
              { label: "No", weighted_share: 0.38, unweighted_n: 380 },
            ],
          },
        ],
        source_links: [
          {
            question_id: "2026-273_q1",
            source_wave_id: "2026-273",
            source_question_id: "2026-273_q1",
            canonical_url: "https://reports.verasight.io/r/apha-2026#q-1",
            source_status: "linked",
          },
        ],
        media_coverage: [],
        citation_source_question_id: "2026-273_q1",
        data_blocks: [],
        sections: [],
      },
    ],
  },
};

const MINI_DOCS = `# Pricing and payment

> Self-Serve pricing.

Source: https://www.verasight.io/docs/run-your-study/pricing-and-payment

## Pricing grid

Standard samples start at $2.50 per complete.
`;

function makeTestHandler(opts?: {
  challengeToken?: string;
  rateLimitMax?: number;
}) {
  const store = createDataStore({
    fetcher: (async (input: string | URL) => {
      if (String(input).includes("structured-output.json")) {
        return new Response(JSON.stringify(MINI_MANIFEST), { status: 200 });
      }
      return new Response(MINI_DOCS, { status: 200 });
    }) as typeof fetch,
  });

  return createHttpHandler({
    store,
    challengeToken: opts?.challengeToken,
    rateLimit: opts?.rateLimitMax
      ? { maxRequests: opts.rateLimitMax, windowMs: 60_000 }
      : undefined,
  });
}

function mcpPost(
  body: Record<string, unknown>,
  headers?: Record<string, string>,
): Request {
  return new Request("https://mcp.data.verasight.io/mcp", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
      ...headers,
    },
    body: JSON.stringify(body),
  });
}

describe("HTTP MCP server", () => {
  it("serves /health with manifest metadata and cache age", async () => {
    const handler = makeTestHandler();
    const res = await handler(new Request("https://mcp.data.verasight.io/health"));
    expect(res.status).toBe(200);
    expect(res.headers.get("x-content-type-options")).toBe("nosniff");
    const json = (await res.json()) as Record<string, unknown>;
    expect(json.status).toBe("ok");
    expect(json.generated_at).toBe("2026-12-16T18:02:10.328Z");
    expect(json.page_count).toBe(1);
    expect(json.wave_count).toBe(1);
    expect(json.docs_page_count).toBe(1);
  });

  it("serves /.well-known/openai-apps-challenge as plain text when configured, 404 otherwise", async () => {
    const unconfigured = makeTestHandler();
    const res404 = await unconfigured(
      new Request("https://mcp.data.verasight.io/.well-known/openai-apps-challenge"),
    );
    expect(res404.status).toBe(404);

    const configured = makeTestHandler({ challengeToken: "openai-proof-123" });
    const res200 = await configured(
      new Request("https://mcp.data.verasight.io/.well-known/openai-apps-challenge"),
    );
    expect(res200.status).toBe(200);
    expect(res200.headers.get("content-type")).toContain("text/plain");
    expect(await res200.text()).toBe("openai-proof-123");
  });

  it("handles stateless MCP initialize, tools/list, and tools/call for 2025-11-25 and 2026-07-28 clients", async () => {
    const handler = makeTestHandler();

    // Initialize with 2026-07-28 client
    const initRes = await handler(
      mcpPost({
        jsonrpc: "2.0",
        id: 1,
        method: "initialize",
        params: {
          protocolVersion: "2026-07-28",
          capabilities: {},
          clientInfo: { name: "test-client", version: "1.0.0" },
        },
      }),
    );
    expect(initRes.status).toBe(200);
    const initJson = (await initRes.json()) as {
      result: {
        protocolVersion: string;
        instructions: string;
        serverInfo: {
          name: string;
          title?: string;
          websiteUrl?: string;
          icons?: Array<{ src: string }>;
        };
      };
    };
    expect(initJson.result.serverInfo.name).toBe("verasight-data-library");
    expect(initJson.result.serverInfo.title).toBe("Verasight Data Library");
    expect(initJson.result.serverInfo.websiteUrl).toBe("https://data.verasight.io");
    expect(initJson.result.serverInfo.icons?.length).toBeGreaterThanOrEqual(1);
    expect(initJson.result.serverInfo.icons?.[0]?.src).toMatch(/\.png$/);
    expect(initJson.result.instructions).toContain("data.verasight.io");
    expect(initJson.result.instructions).not.toMatch(/\bpricing\b/i);

    // tools/list with MCP-Protocol-Version: 2026-07-28
    const listRes = await handler(
      mcpPost(
        {
          jsonrpc: "2.0",
          id: 2,
          method: "tools/list",
          params: {},
        },
        { "MCP-Protocol-Version": "2026-07-28" },
      ),
    );
    expect(listRes.status).toBe(200);
    const listJson = (await listRes.json()) as {
      result: {
        tools: Array<{
          name: string;
          title?: string;
          description?: string;
          inputSchema?: unknown;
          annotations?: {
            readOnlyHint?: boolean;
            destructiveHint?: boolean;
            idempotentHint?: boolean;
            openWorldHint?: boolean;
          };
        }>;
      };
    };
    expect(listJson.result.tools.map((t) => t.name).sort()).toEqual([
      "get_finding",
      "list_topics_and_waves",
      "search_findings",
      "search_self_serve_docs",
    ]);
    for (const tool of listJson.result.tools) {
      expect(tool.name.length).toBeLessThanOrEqual(64);
      expect(tool.title).toBeTruthy();
      expect(tool.title).not.toMatch(/verasight/i);
      expect(JSON.stringify(tool)).not.toMatch(/\bpricing\b/i);
      expect(tool.annotations).toEqual({
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      });
    }

    // tools/call search_findings -> get_finding
    const callRes = await handler(
      mcpPost(
        {
          jsonrpc: "2.0",
          id: 3,
          method: "tools/call",
          params: {
            name: "search_findings",
            arguments: { query: "Narcan" },
          },
        },
        { "MCP-Protocol-Version": "2025-11-25" },
      ),
    );
    expect(callRes.status).toBe(200);
    const callJson = (await callRes.json()) as {
      result: { content: Array<{ type: string; text: string }> };
    };
    const payloadText = callJson.result.content[0]?.text ?? "";
    expect(payloadText).toContain("sample-health-q");
    // No tracking or internal IDs in tool response payloads
    expect(payloadText).not.toMatch(/trace_id|session_id|request_id/i);
  });

  it("returns 405 on GET /mcp, 200 on DELETE /mcp, and 429 when rate limited", async () => {
    const handler = makeTestHandler({ rateLimitMax: 2 });

    const getRes = await handler(
      new Request("https://mcp.data.verasight.io/mcp", { method: "GET" }),
    );
    expect(getRes.status).toBe(405);

    const delRes = await handler(
      new Request("https://mcp.data.verasight.io/mcp", { method: "DELETE" }),
    );
    expect(delRes.status).toBe(200);

    // Third request from same IP hits rate limit
    const thirdRes = await handler(
      new Request("https://mcp.data.verasight.io/mcp", { method: "DELETE" }),
    );
    expect(thirdRes.status).toBe(429);

    // Oversized POST body rejected with 413
    const fresh = makeTestHandler();
    const bigRes = await fresh(
      new Request("https://mcp.data.verasight.io/mcp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Content-Length": String(100 * 1024),
        },
        body: "{}",
      }),
    );
    expect(bigRes.status).toBe(413);
    expect(bigRes.headers.get("cache-control")).toBe("no-store");
  });

  it("serves HTML landing page and static assets at / and JSON metadata when Accept is application/json", async () => {
    const handler = makeTestHandler();

    const htmlRes = await handler(
      new Request("https://mcp.data.verasight.io/", {
        headers: { Accept: "text/html,application/xhtml+xml" },
      }),
    );
    expect(htmlRes.status).toBe(200);
    expect(htmlRes.headers.get("content-type")).toContain("text/html");
    const html = await htmlRes.text();
    expect(html).toContain("https://mcp.data.verasight.io/mcp");
    expect(html).toContain("research@verasight.io");
    expect(html).toContain("https://github.com/Verasight/verasight-mcp");
    expect(html).toContain("cursor://anysphere.cursor-deeplink/mcp/install");
    expect(html).toContain(
      'data-wave-signature="built by a wave in progress. waves don\'t die."',
    );

    const cssRes = await handler(
      new Request("https://mcp.data.verasight.io/styles.css"),
    );
    expect(cssRes.status).toBe(200);
    expect(cssRes.headers.get("content-type")).toContain("text/css");

    const jsRes = await handler(
      new Request("https://mcp.data.verasight.io/app.js"),
    );
    expect(jsRes.status).toBe(200);
    expect(jsRes.headers.get("content-type")).toContain("javascript");

    const jsonRes = await handler(
      new Request("https://mcp.data.verasight.io/", {
        headers: { Accept: "application/json" },
      }),
    );
    expect(jsonRes.status).toBe(200);
    expect(jsonRes.headers.get("content-type")).toContain("application/json");
    const meta = (await jsonRes.json()) as { docs: string };
    expect(meta.docs).toBe("https://mcp.data.verasight.io");
  });
});
