import assert from "node:assert/strict";

const DEFAULT_BASE_URL = "https://verasight-mcp.vercel.app";

interface CheckResult {
  name: string;
  passed: boolean;
  detail: string;
  latencyMs: number;
}

async function rpcCall<T>(
  mcpUrl: string,
  body: Record<string, unknown>,
  protocolVersion = "2025-11-25",
): Promise<{ status: number; headers: Headers; json: T }> {
  const res = await fetch(mcpUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
      "MCP-Protocol-Version": protocolVersion,
    },
    body: JSON.stringify(body),
  });
  const text = await res.text();
  return {
    status: res.status,
    headers: res.headers,
    json: JSON.parse(text) as T,
  };
}

async function callTool<T>(
  mcpUrl: string,
  name: string,
  args: Record<string, unknown>,
): Promise<{ payload: T; rawText: string }> {
  const { status, json } = await rpcCall<{
    result?: {
      isError?: boolean;
      content: Array<{ type: string; text: string }>;
    };
    error?: unknown;
  }>(mcpUrl, {
    jsonrpc: "2.0",
    id: Math.floor(Math.random() * 100000),
    method: "tools/call",
    params: { name, arguments: args },
  });

  assert.equal(status, 200, `Expected HTTP 200 for tools/call ${name}`);
  assert.equal(json.error, undefined, `Unexpected JSON-RPC error for ${name}`);
  assert.notEqual(json.result?.isError, true, `Tool ${name} returned isError`);
  const rawText = json.result?.content?.[0]?.text ?? "";
  assert.ok(
    !/trace_id|session_id|request_id/i.test(rawText),
    `Internal tracking ID leaked in ${name} output`,
  );
  return { payload: JSON.parse(rawText) as T, rawText };
}

async function main() {
  const baseUrl = (
    process.argv[2] ??
    process.env.VERASIGHT_MCP_BASE_URL ??
    DEFAULT_BASE_URL
  ).replace(/\/+$/, "");
  const mcpUrl = `${baseUrl}/mcp`;
  const healthUrl = `${baseUrl}/health`;

  const results: CheckResult[] = [];

  async function runCheck(name: string, fn: () => Promise<string>) {
    const start = Date.now();
    try {
      const detail = await fn();
      results.push({
        name,
        passed: true,
        detail,
        latencyMs: Date.now() - start,
      });
    } catch (err) {
      results.push({
        name,
        passed: false,
        detail: err instanceof Error ? err.message : String(err),
        latencyMs: Date.now() - start,
      });
    }
  }

  await runCheck("GET / landing page & docs surface", async () => {
    const res = await fetch(`${baseUrl}/`, {
      headers: { Accept: "text/html,application/xhtml+xml" },
    });
    assert.equal(res.status, 200);
    const ct = res.headers.get("content-type") ?? "";
    assert.ok(ct.includes("text/html"), `Expected text/html on /, got ${ct}`);
    const html = await res.text();
    assert.ok(html.includes("mcp.data.verasight.io/mcp"));
    assert.ok(html.includes("research@verasight.io"));
    return "HTML landing page HTTP 200 with endpoint and support contact";
  });

  await runCheck("GET /health metadata & headers", async () => {
    const res = await fetch(healthUrl);
    assert.equal(res.status, 200);
    assert.equal(res.headers.get("x-content-type-options"), "nosniff");
    const h = (await res.json()) as {
      status: string;
      page_count: number;
      wave_count: number;
      docs_page_count: number;
      generated_at: string;
    };
    assert.equal(h.status, "ok");
    assert.ok(h.page_count > 1000, `Expected >1000 pages, got ${h.page_count}`);
    assert.ok(h.wave_count >= 38, `Expected >=38 waves, got ${h.wave_count}`);
    assert.ok(h.docs_page_count >= 15, `Expected >=15 docs pages`);
    return `${h.page_count} pages, ${h.wave_count} waves, ${h.docs_page_count} docs (${h.generated_at})`;
  });

  await runCheck("HTTP method semantics (GET 405, DELETE 200, OPTIONS 204)", async () => {
    const [getRes, delRes, optRes] = await Promise.all([
      fetch(mcpUrl, { method: "GET" }),
      fetch(mcpUrl, { method: "DELETE" }),
      fetch(mcpUrl, { method: "OPTIONS" }),
    ]);
    assert.equal(getRes.status, 405);
    assert.equal(delRes.status, 200);
    assert.equal(optRes.status, 204);
    assert.equal(optRes.headers.get("access-control-allow-origin"), "*");
    return "GET=405 DELETE=200 OPTIONS=204";
  });

  await runCheck("MCP initialize (2025-11-25 & 2026-07-28) + serverInfo policy", async () => {
    for (const ver of ["2025-11-25", "2026-07-28"]) {
      const { status, json } = await rpcCall<{
        result: {
          serverInfo: {
            name: string;
            title?: string;
            websiteUrl?: string;
            icons?: Array<{ src: string }>;
          };
          instructions: string;
        };
      }>(
        mcpUrl,
        {
          jsonrpc: "2.0",
          id: 1,
          method: "initialize",
          params: {
            protocolVersion: ver,
            capabilities: {},
            clientInfo: { name: "verasight-verify", version: "1.0" },
          },
        },
        ver,
      );
      assert.equal(status, 200);
      assert.equal(json.result.serverInfo.name, "verasight-data-library");
      assert.equal(json.result.serverInfo.title, "Verasight Data Library");
      assert.equal(json.result.serverInfo.websiteUrl, "https://data.verasight.io");
      assert.ok((json.result.serverInfo.icons?.length ?? 0) >= 1);
      assert.ok(!/\bpricing\b/i.test(json.result.instructions));
    }
    return "2025-11-25 and 2026-07-28 initialized cleanly";
  });

  await runCheck("MCP tools/list contract & directory policy", async () => {
    const { status, json } = await rpcCall<{
      result: {
        tools: Array<{
          name: string;
          title?: string;
          annotations?: Record<string, boolean>;
        }>;
      };
    }>(mcpUrl, {
      jsonrpc: "2.0",
      id: 2,
      method: "tools/list",
      params: {},
    });
    assert.equal(status, 200);
    const names = json.result.tools.map((t) => t.name).sort();
    assert.deepEqual(names, [
      "get_finding",
      "list_topics_and_waves",
      "search_findings",
      "search_self_serve_docs",
    ]);
    for (const tool of json.result.tools) {
      assert.ok(tool.name.length <= 64);
      assert.ok(tool.title);
      assert.ok(!/\bpricing\b/i.test(JSON.stringify(tool)));
      assert.deepEqual(tool.annotations, {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      });
    }
    return `4 read-only tools verified`;
  });

  await runCheck("search_findings recency + exact lookup (AI health)", async () => {
    const { payload: search } = await callTool<{
      matches: Array<{ slug: string; url: string }>;
    }>(mcpUrl, "search_findings", {
      query: "latest AI health advice",
      limit: 3,
    });
    assert.equal(search.matches[0]?.slug, "ai-health-advice-doctors-last-word");

    const { payload: detail } = await callTool<{
      found: boolean;
      url: string;
      base_n: number;
      margin_of_error: string;
      source_questions: Array<{ question_wording: string }>;
    }>(mcpUrl, "get_finding", { slug: "ai-health-advice-doctors-last-word" });
    assert.equal(detail.found, true);
    assert.equal(detail.base_n, 1000);
    assert.equal(detail.margin_of_error, "+/- 3.3%");
    assert.ok(detail.source_questions.length >= 6);
    const head = await fetch(detail.url, { method: "HEAD" });
    assert.equal(head.status, 200);
    return `ai-health-advice-doctors-last-word verified (HTTP 200)`;
  });

  await runCheck("screened population preservation (Instagram users)", async () => {
    const { payload } = await callTool<{
      found: boolean;
      population: string;
      base_n: number;
      has_crosstabs: boolean;
      crosstab_availability_note: string;
    }>(mcpUrl, "get_finding", { slug: "social-media-time-people-want-back" });
    assert.equal(payload.found, true);
    assert.equal(payload.base_n, 747);
    assert.ok(payload.population.toLowerCase().includes("typical week"));
    assert.equal(payload.has_crosstabs, false);
    return `population="${payload.population}", n=${payload.base_n}`;
  });

  await runCheck("adversarial refusals (work from home, egg prices, 2032 forecast, Gallup)", async () => {
    const refusals = [
      "work from home",
      "egg prices",
      "2032 presidential election winner forecast",
      "gallup weekly presidential approval tracking",
    ];
    for (const q of refusals) {
      const { payload } = await callTool<{
        matches: unknown[];
        refusal_hint: string | null;
      }>(mcpUrl, "search_findings", { query: q, limit: 3 });
      assert.equal(
        payload.matches.length,
        0,
        `Expected 0 matches for "${q}", got ${payload.matches.length}`,
      );
      assert.ok(payload.refusal_hint, `Expected refusal_hint for "${q}"`);
    }
    return `4/4 adversarial refusals clean`;
  });

  await runCheck("adversarial precision (crypto trend, gun control, cost of living)", async () => {
    const { payload: crypto } = await callTool<{
      matches: Array<{ slug: string }>;
    }>(mcpUrl, "search_findings", {
      query: "crypto ownership trend",
      limit: 3,
    });
    assert.ok(
      crypto.matches.some((m) => m.slug.includes("crypto")),
      "Expected crypto finding for crypto ownership trend",
    );

    const { payload: guns } = await callTool<{
      matches: Array<{ slug: string }>;
    }>(mcpUrl, "search_findings", { query: "gun control", limit: 3 });
    assert.ok(guns.matches.length > 0);
    assert.ok(
      !guns.matches.some((m) => m.slug.includes("appliance")),
      "Kitchen appliance false match returned for gun control",
    );

    const { payload: col } = await callTool<{
      matches: Array<{ slug: string }>;
    }>(mcpUrl, "search_findings", { query: "cost of living", limit: 3 });
    assert.ok(
      col.matches.some(
        (m) =>
          m.slug.includes("rising-prices") || m.slug.includes("inflation"),
      ),
      "Expected inflation/rising prices finding for cost of living",
    );
    return `3/3 adversarial recall checks clean`;
  });

  await runCheck("list_topics_and_waves + search_self_serve_docs", async () => {
    const { payload: overview } = await callTool<{
      totals: { page_count: number; wave_count: number };
      recent_waves: Array<{ wave_id: string }>;
    }>(mcpUrl, "list_topics_and_waves", { limit: 5 });
    assert.ok(overview.totals.page_count > 1000);
    assert.ok(overview.recent_waves.length === 5);

    const { payload: docs } = await callTool<{
      matches: Array<{ page_url: string }>;
    }>(mcpUrl, "search_self_serve_docs", {
      query: "survey weights CPS benchmarks",
      limit: 3,
    });
    assert.equal(
      docs.matches[0]?.page_url,
      "https://www.verasight.io/docs/data-and-methods/survey-weights",
    );
    return `overview + survey-weights docs verified`;
  });

  console.log(`\n=== Verasight MCP Live Regression (${baseUrl}) ===`);
  let failed = 0;
  for (const r of results) {
    const tag = r.passed ? "PASS" : "FAIL";
    if (!r.passed) failed += 1;
    console.log(`[${tag}] ${r.name} (${r.latencyMs}ms): ${r.detail}`);
  }
  console.log(
    `\nSummary: ${results.length - failed}/${results.length} checks passed.`,
  );

  if (failed > 0) {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
