import { describe, expect, it, vi } from "vitest";
import { createDataStore } from "../src/data/store.js";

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
        title: "Sample health finding",
        dek: "Among U.S. adults, 50% agree.",
        summary: ["50% agree."],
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
            title: "Do you agree?",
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
              { label: "Agree", weighted_share: 0.5, unweighted_n: 500 },
              { label: "Disagree", weighted_share: 0.5, unweighted_n: 500 },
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

const MINI_DOCS = `# Verasight Self-Serve documentation

> Self-Serve overview.

Source: https://www.verasight.io/docs

## Overview

Run studies fast.
`;

describe("createDataStore", () => {
  it("fetches once per TTL window, deduplicates concurrent loads, and reports health metadata", async () => {
    let now = 1_700_000_000_000;
    const fetcher = vi.fn(async (input: string | URL) => {
      const url = String(input);
      if (url.includes("structured-output.json")) {
        return new Response(JSON.stringify(MINI_MANIFEST), { status: 200 });
      }
      return new Response(MINI_DOCS, { status: 200 });
    });

    const store = createDataStore({
      ttlMs: 60_000,
      fetcher: fetcher as typeof fetch,
      now: () => now,
    });

    const [a, b] = await Promise.all([store.getSnapshot(), store.getSnapshot()]);
    expect(a.manifest.pageCount).toBe(1);
    expect(b.docs.pages).toHaveLength(1);
    expect(fetcher).toHaveBeenCalledTimes(2); // 1 manifest + 1 docs

    // Within TTL: served from cache without refetching
    now += 30_000;
    const health = await store.getHealth();
    expect(health.generated_at).toBe("2026-12-16T18:02:10.328Z");
    expect(health.page_count).toBe(1);
    expect(health.wave_count).toBe(1);
    expect(health.docs_page_count).toBe(1);
    expect(health.cache_age_seconds).toBe(30);
    expect(fetcher).toHaveBeenCalledTimes(2);

    // Past TTL: refreshes
    now += 40_000;
    await store.getSnapshot();
    expect(fetcher).toHaveBeenCalledTimes(4);
  });
});
