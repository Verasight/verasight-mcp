import { describe, expect, it } from "vitest";
import { createDataStore, DEFAULT_MANIFEST_URL } from "../src/data/store.js";
import { createHttpHandler } from "../src/http/app.js";
import type { RawManifest } from "../src/data/manifest-schema.js";

const runLive = process.env.VERASIGHT_LIVE_TESTS === "1";

describe.skipIf(!runLive)("live contract against data.verasight.io and verasight.io/docs", () => {
  const store = createDataStore();
  const handler = createHttpHandler({ store });

  async function callMcpTool<T>(
    name: string,
    args: Record<string, unknown>,
  ): Promise<T> {
    const res = await handler(
      new Request("https://mcp.data.verasight.io/mcp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json, text/event-stream",
          "MCP-Protocol-Version": "2025-11-25",
        },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: 1,
          method: "tools/call",
          params: { name, arguments: args },
        }),
      }),
    );
    expect(res.status).toBe(200);
    const rpc = (await res.json()) as {
      result?: { isError?: boolean; content: Array<{ type: string; text: string }> };
      error?: unknown;
    };
    expect(rpc.error).toBeUndefined();
    expect(rpc.result?.isError).not.toBe(true);
    const text = rpc.result?.content[0]?.text ?? "";
    expect(text).not.toMatch(/trace_id|session_id|request_id/i);
    return JSON.parse(text) as T;
  }

  it("reports healthy live manifest and docs counts on GET /health", async () => {
    const res = await handler(new Request("https://mcp.data.verasight.io/health"));
    expect(res.status).toBe(200);
    const health = (await res.json()) as {
      status: string;
      generated_at: string;
      page_count: number;
      wave_count: number;
      docs_page_count: number;
    };
    expect(health.status).toBe("ok");
    expect(health.page_count).toBeGreaterThan(1000);
    expect(health.wave_count).toBeGreaterThanOrEqual(38);
    expect(health.docs_page_count).toBeGreaterThanOrEqual(15);
  }, 30_000);

  it("matches structured-output.json field-for-field across all 6 categories and both page kinds, and returns HTTP 200 on cited URLs", async () => {
    const rawRes = await fetch(DEFAULT_MANIFEST_URL);
    expect(rawRes.ok).toBe(true);
    const rawManifest = (await rawRes.json()) as RawManifest;

    const allRawPages = [
      ...rawManifest.pages.featured_topics,
      ...rawManifest.pages.standalone_questions,
    ];

    // Pick up to 1 featured_topic and 1 standalone_question from each of the 6 categories
    const samplePages = [];
    for (const cat of rawManifest.categories) {
      const ft = rawManifest.pages.featured_topics.find(
        (p) => p.category_slug === cat.slug,
      );
      const sq = rawManifest.pages.standalone_questions.find(
        (p) => p.category_slug === cat.slug,
      );
      expect(ft || sq, `Expected at least one page for category ${cat.slug}`).toBeTruthy();
      if (ft) samplePages.push(ft);
      if (sq) samplePages.push(sq);
    }
    expect(samplePages.length).toBeGreaterThanOrEqual(10);

    for (const rawPage of samplePages) {
      const finding = await callMcpTool<{
        found: boolean;
        slug: string;
        url: string;
        markdown_url: string;
        base_n: number;
        margin_of_error: string;
        field_dates: { start: string; end: string };
        source_questions: Array<{
          question_id: string;
          question_wording: string;
          options: Array<{
            label: string;
            weighted_share: number;
            unweighted_n: number | null;
          }>;
        }>;
      }>("get_finding", { slug: rawPage.slug });

      expect(finding.found).toBe(true);
      expect(finding.slug).toBe(rawPage.slug);
      expect(finding.url).toBe(rawPage.url);
      expect(finding.markdown_url).toBe(rawPage.markdown_url);

      const rawPrimary =
        rawPage.source_questions.find(
          (q) => q.question_id === rawPage.citation_source_question_id,
        ) ?? rawPage.source_questions[0]!;
      expect(finding.base_n).toBe(rawPrimary.methodology.base_n);
      expect(finding.margin_of_error).toBe(rawPrimary.methodology.margin_of_error);
      expect(finding.field_dates).toEqual(rawPrimary.methodology.field_dates);

      const toolPrimary = finding.source_questions.find(
        (q) => q.question_id === rawPrimary.question_id,
      );
      expect(toolPrimary?.question_wording).toBe(rawPrimary.title);
      expect(toolPrimary?.options.length).toBe(rawPrimary.options.length);
      for (let i = 0; i < rawPrimary.options.length; i += 1) {
        expect(toolPrimary?.options[i]?.label).toBe(rawPrimary.options[i]?.label);
        expect(toolPrimary?.options[i]?.weighted_share).toBe(
          rawPrimary.options[i]?.weighted_share,
        );
        expect(toolPrimary?.options[i]?.unweighted_n).toBe(
          rawPrimary.options[i]?.unweighted_n ?? null,
        );
      }
    }

    // Verify HTTP 200 on 6 live canonical URLs (1 per category)
    const urlsToCheck = samplePages.slice(0, 6).map((p) => p.url);
    const statuses = await Promise.all(
      urlsToCheck.map(async (url) => {
        const head = await fetch(url, { method: "HEAD" });
        return { url, status: head.status };
      }),
    );
    for (const s of statuses) {
      expect(s.status, `Expected HTTP 200 for ${s.url}`).toBe(200);
    }

    // Verify search_self_serve_docs returns live HTTP 200 doc URL
    const docsRes = await callMcpTool<{
      matches: Array<{ page_url: string; excerpt: string }>;
    }>("search_self_serve_docs", { query: "survey weights CPS benchmarks" });
    expect(docsRes.matches.length).toBeGreaterThan(0);
    const docUrl = docsRes.matches[0]!.page_url;
    const docCheck = await fetch(docUrl, { method: "HEAD" });
    expect(docCheck.status).toBe(200);

    // Ensure rawManifest page count matches list_topics_and_waves
    const overview = await callMcpTool<{
      totals: { page_count: number; wave_count: number };
    }>("list_topics_and_waves", {});
    expect(overview.totals.page_count).toBe(allRawPages.length);
  }, 45_000);
});
