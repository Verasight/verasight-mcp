import { describe, expect, it } from "vitest";
import { parseSelfServeDocs } from "../src/data/docs-loader.js";
import { parseManifest } from "../src/data/manifest-loader.js";
import { createDocsIndex, createFindingsIndex } from "../src/search/ranker.js";
import type { DataSnapshot } from "../src/data/store.js";
import {
  handleGetFinding,
  handleListTopicsAndWaves,
  handleSearchFindings,
  handleSearchSelfServeDocs,
} from "../src/tools/handlers.js";

function makeSnapshot(): DataSnapshot {
  const manifest = parseManifest({
    schema_version: "site-output.v1",
    site_url: "https://data.verasight.io",
    generated_at: "2026-12-16T18:02:10.328Z",
    artifact_type: "site_output_manifest",
    source_wave_ids: ["2026-257"],
    summary: {
      category_count: 1,
      featured_topic_count: 1,
      standalone_question_count: 0,
      page_count: 1,
    },
    categories: [{ name: "Culture", label: "Culture", slug: "culture" }],
    pages: {
      featured_topics: [
        {
          page_kind: "featured_topic",
          template: "feature_article",
          slug: "social-media-time-people-want-back",
          route: "/culture/social-media-time-people-want-back",
          url: "https://data.verasight.io/culture/social-media-time-people-want-back/",
          markdown_url:
            "https://data.verasight.io/culture/social-media-time-people-want-back/index.html.md",
          category: "Culture",
          category_label: "Culture",
          category_slug: "culture",
          title: "Many users want to spend less time on Instagram and Facebook",
          dek: "Among U.S. adults who use each platform in a typical week, 45.9% of Instagram users want to spend less time there.",
          summary: [
            "Among U.S. adults who use Instagram in a typical week, 45.9% want to spend less time on it.",
          ],
          tags: {
            page_kind: "featured_topic",
            template: "feature_article",
            category: "Culture",
            category_label: "Culture",
            category_slug: "culture",
            url_slug: "social-media-time-people-want-back",
            source_wave_ids: ["2026-257"],
            question_count: 1,
            evidence_count: 1,
          },
          source_question_ids: ["2026-257_q5_2"],
          source_questions: [
            {
              question_id: "2026-257_q5_2",
              source_wave_id: "2026-257",
              source_question_id: "2026-257_q5_2",
              title:
                "Overall, would you like to spend more time or less time on each of these? Item: Instagram",
              context: null,
              canonical_url:
                "https://reports.verasight.io/r/thompson-leisure-regret#q-5",
              source_status: "linked",
              methodology: {
                field_dates: { start: "2026-09-23", end: "2026-09-25" },
                base_n: 747,
                margin_of_error: "+/- 4.3%",
                module_name: "Verasight Free Time Survey with Derek Thompson",
              },
              options: [
                {
                  label: "About the same time",
                  weighted_share: 0.461910165,
                  unweighted_n: 359,
                },
                {
                  label: "A little less time",
                  weighted_share: 0.287100122,
                  unweighted_n: 208,
                },
                {
                  label: "Much less time",
                  weighted_share: 0.172353994,
                  unweighted_n: 122,
                },
              ],
            },
          ],
          source_links: [
            {
              question_id: "2026-257_q5_2",
              source_wave_id: "2026-257",
              source_question_id: "2026-257_q5_2",
              canonical_url:
                "https://reports.verasight.io/r/thompson-leisure-regret#q-5",
              source_status: "linked",
            },
          ],
          media_coverage: [],
          citation_source_question_id: "2026-257_q5_2",
          data_blocks: [
            {
              id: "evidence_1",
              block_kind: "data_visualization",
              role: "primary",
              visualization_type: "stacked_bar",
              question_ids: ["2026-257_q5_2"],
              dimension: null,
              eyebrow: "Topline",
              title: "Instagram users want less time",
              context: null,
              metadata: "2026 · base n 747 · +/- 4.3%",
              source_wave_id: "2026-257",
              report_title: "Verasight Free Time Survey with Derek Thompson",
              note: null,
              source_url:
                "https://reports.verasight.io/r/thompson-leisure-regret#q-5",
              source_status: "linked",
              source_label: "View source data",
            },
          ],
          sections: [],
        },
      ],
      standalone_questions: [],
    },
  });

  const docs = parseSelfServeDocs(`# Pricing and payment

> Per-respondent pricing for Self-Serve studies.

Source: https://www.verasight.io/docs/run-your-study/pricing-and-payment

## Sample pricing

General population samples start at $2.50 per complete.
`);

  return {
    manifest,
    docs,
    findingsIndex: createFindingsIndex(manifest),
    docsIndex: createDocsIndex(docs),
    loadedAt: Date.now(),
  };
}

describe("MCP tool handlers", () => {
  it("search_findings returns ranked matches with screened population and refusal hint on empty result", () => {
    const snapshot = makeSnapshot();

    const hit = handleSearchFindings(snapshot, { query: "Instagram less time" });
    expect(hit.matches).toHaveLength(1);
    expect(hit.matches[0]?.slug).toBe("social-media-time-people-want-back");
    expect(hit.matches[0]?.population).toBe(
      "U.S. adults who use each platform in a typical week",
    );
    expect(hit.matches[0]?.base_n).toBe(747);
    expect(hit.refusal_hint).toBeNull();

    const miss = handleSearchFindings(snapshot, {
      query: "quarterly earnings forecast for spacex",
    });
    expect(miss.matches).toHaveLength(0);
    expect(miss.refusal_hint).toContain("No published Verasight Data Library");
  });

  it("get_finding returns verbatim question wording, exact weighted shares, citation string, and clean not-found refusal", () => {
    const snapshot = makeSnapshot();

    const found = handleGetFinding(snapshot, {
      slug: "social-media-time-people-want-back",
    });
    expect(found.found).toBe(true);
    if (found.found) {
      expect(found.source_questions[0]?.question_wording).toBe(
        "Overall, would you like to spend more time or less time on each of these? Item: Instagram",
      );
      expect(found.source_questions[0]?.full_question_prompt).toBe(
        "Overall, would you like to spend more time or less time on each of these? Item: Instagram",
      );
      expect(found.source_questions[0]?.options[0]?.weighted_share_percent).toBe(
        "46.2%",
      );
      expect(found.margin_of_error).toBe("+/- 4.3%");
      expect(found.citation).toContain("https://data.verasight.io/culture/social-media-time-people-want-back/");
      expect(found.citation).toContain("n = 747");
      expect(found.has_crosstabs).toBe(false);
    }

    const missing = handleGetFinding(snapshot, { slug: "does-not-exist" });
    expect(missing.found).toBe(false);
  });

  it("list_topics_and_waves returns category coverage, waves, and featured topics", () => {
    const snapshot = makeSnapshot();
    const res = handleListTopicsAndWaves(snapshot, {});

    expect(res.totals.page_count).toBe(1);
    expect(res.recent_waves[0]?.wave_id).toBe("2026-257");
    expect(res.featured_topics[0]?.slug).toBe(
      "social-media-time-people-want-back",
    );
  });

  it("search_self_serve_docs returns factual excerpts and canonical verasight.io/docs URLs", () => {
    const snapshot = makeSnapshot();
    const res = handleSearchSelfServeDocs(snapshot, {
      query: "pricing per complete",
    });

    expect(res.matches).toHaveLength(1);
    expect(res.matches[0]?.page_url).toBe(
      "https://www.verasight.io/docs/run-your-study/pricing-and-payment",
    );
    expect(res.matches[0]?.excerpt).toContain("$2.50");
  });

  it("includes question lead-in context in full_question_prompt and preserves long docs sections up to 3200 chars", () => {
    const manifest = parseManifest({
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
            slug: "overdose-check",
            route: "/health/overdose-check",
            url: "https://data.verasight.io/health/overdose-check/",
            markdown_url: "https://data.verasight.io/health/overdose-check/index.html.md",
            category: "Health",
            category_label: "Health",
            category_slug: "health",
            title: "Overdose response readiness",
            dek: "Weighted shares for overdose response.",
            summary: ["Weighted shares."],
            tags: {
              page_kind: "standalone_question",
              template: "question_readout",
              category: "Health",
              category_label: "Health",
              category_slug: "health",
              url_slug: "overdose-check",
              source_wave_ids: ["2026-273"],
              question_count: 1,
              evidence_count: 1,
            },
            source_question_ids: ["2026-273_q75"],
            source_questions: [
              {
                question_id: "2026-273_q75",
                source_wave_id: "2026-273",
                source_question_id: "2026-273_q75",
                title: "What would you do?",
                context: "Naloxone (Narcan) can reverse an opioid overdose.",
                canonical_url: "https://reports.verasight.io/r/apha-2026#q-75",
                source_status: "linked",
                methodology: {
                  field_dates: { start: "2026-11-23", end: "2026-12-02" },
                  base_n: 1000,
                  margin_of_error: "+/- 3.3%",
                },
                options: [{ label: "Call 911", weighted_share: 0.824, unweighted_n: 824 }],
              },
            ],
            source_links: [],
            media_coverage: [],
            citation_source_question_id: "2026-273_q75",
            data_blocks: [],
            sections: [],
          },
        ],
      },
    });
    const padding = "Qualtrics merge guidance details. ".repeat(35);
    const docs = parseSelfServeDocs(`# Your data file

> Merging exports.

Source: https://www.verasight.io/docs/data-and-methods/your-data-file

## Remove duplicate and incomplete responses

${padding}

Skip the two extra Qualtrics header rows and read vsid as text (col_character()).
`);
    const snapshot: DataSnapshot = {
      manifest,
      docs,
      findingsIndex: createFindingsIndex(manifest),
      docsIndex: createDocsIndex(docs),
      loadedAt: Date.now(),
    };

    const found = handleGetFinding(snapshot, { slug: "overdose-check" });
    expect(found.found).toBe(true);
    if (found.found) {
      expect(found.source_questions[0]?.full_question_prompt).toBe(
        "Naloxone (Narcan) can reverse an opioid overdose. What would you do?",
      );
    }

    const docRes = handleSearchSelfServeDocs(snapshot, {
      query: "Qualtrics merge vsid duplicate",
    });
    expect(docRes.matches[0]?.excerpt).toContain("Skip the two extra Qualtrics header rows");
    expect(docRes.matches[0]?.excerpt).toContain("col_character()");
  });
});
