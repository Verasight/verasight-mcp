import { describe, expect, it } from "vitest";
import { parseManifest } from "../src/data/manifest-loader.js";

function makeRawManifest(overrides?: Record<string, unknown>) {
  return {
    schema_version: "site-output.v1",
    site_url: "https://data.verasight.io",
    generated_at: "2026-12-16T18:02:10.328Z",
    artifact_type: "site_output_manifest",
    source_wave_ids: ["2026-257", "2026-044"],
    summary: {
      category_count: 2,
      featured_topic_count: 1,
      standalone_question_count: 1,
      page_count: 2,
    },
    categories: [
      { name: "Culture", label: "Culture", slug: "culture" },
      { name: "AI & Tech", label: "AI & Tech", slug: "ai" },
    ],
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
                  label: "Much more time",
                  weighted_share: 0.03727442235369584,
                  unweighted_n: 23,
                },
                {
                  label: "About the same time",
                  weighted_share: 0.4619101650009137,
                  unweighted_n: 359,
                },
                {
                  label: "A little less time",
                  weighted_share: 0.2871001223716651,
                  unweighted_n: 208,
                },
                {
                  label: "Much less time",
                  weighted_share: 0.1723539942023541,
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
              title: "Nearly half of Instagram users want less time.",
              context:
                "Overall, would you like to spend more time or less time on each of these? - Instagram",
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
          sections: [
            {
              id: "sec-1",
              label: "Overview",
              heading: "Nearly half want less time",
              paragraphs: ["45.9% want less time."],
              question_ids: ["2026-257_q5_2"],
              data_block_ids: ["evidence_1"],
            },
          ],
        },
      ],
      standalone_questions: [
        {
          page_kind: "standalone_question",
          template: "question_readout",
          slug: "adults-views-on-ai-in-elections",
          route: "/ai/adults-views-on-ai-in-elections",
          url: "https://data.verasight.io/ai/adults-views-on-ai-in-elections/",
          markdown_url:
            "https://data.verasight.io/ai/adults-views-on-ai-in-elections/index.html.md",
          category: "AI & Tech",
          category_label: "AI & Tech",
          category_slug: "ai",
          title: "Most Americans are uncomfortable using AI chatbots to choose candidates",
          dek: "Among U.S. adults, 63.2% are not very or not at all comfortable using an AI chatbot to decide who to vote for.",
          summary: [
            "Among U.S. adults, 63.2% are uncomfortable using an AI chatbot to choose a candidate.",
          ],
          tags: {
            page_kind: "standalone_question",
            template: "question_readout",
            category: "AI & Tech",
            category_label: "AI & Tech",
            category_slug: "ai",
            url_slug: "adults-views-on-ai-in-elections",
            response_mode: "single_choice",
            rendered_wave_id: "2026-044",
            source_wave_ids: ["2026-044"],
            question_count: 1,
            evidence_count: 1,
          },
          source_question_ids: ["2026-044_q1_1"],
          source_questions: [
            {
              question_id: "2026-044_q1_1",
              source_wave_id: "2026-044",
              source_question_id: "2026-044_q1_1",
              title:
                "How comfortable would you be using an AI chatbot to help you decide which candidate to vote for in the upcoming 2026 midterm elections?",
              context: null,
              canonical_url:
                "https://reports.verasight.io/r/omnibus-2026-044#q-1-1",
              source_status: "linked",
              methodology: {
                field_dates: { start: "2026-03-06", end: "2026-03-16" },
                base_n: 1000,
                margin_of_error: "+/- 3.4%",
                module_name: "Module 1: Technology, Finance, & Media",
              },
              options: [
                {
                  label: "Very comfortable",
                  weighted_share: 0.1135,
                  unweighted_n: 110,
                },
                {
                  label: "Somewhat comfortable",
                  weighted_share: 0.2549,
                  unweighted_n: 250,
                },
                {
                  label: "Not very comfortable",
                  weighted_share: 0.2531,
                  unweighted_n: 253,
                },
                {
                  label: "Not at all comfortable",
                  weighted_share: 0.3785,
                  unweighted_n: 387,
                },
              ],
            },
          ],
          source_links: [
            {
              question_id: "2026-044_q1_1",
              source_wave_id: "2026-044",
              source_question_id: "2026-044_q1_1",
              canonical_url:
                "https://reports.verasight.io/r/omnibus-2026-044#q-1-1",
              source_status: "linked",
            },
          ],
          media_coverage: [],
          citation_source_question_id: "2026-044_q1_1",
          data_blocks: [
            {
              id: "evidence_3",
              block_kind: "data_visualization",
              role: "secondary",
              visualization_type: "table",
              question_ids: ["2026-044_q1_1"],
              dimension: "age_bucket",
              eyebrow: "Crosstab view",
              title:
                "Adults 65 and older were less comfortable with AI vote choice, 22% vs. 48%.",
              context:
                "How comfortable would you be using an AI chatbot to help you decide which candidate to vote for? · by age_bucket",
              metadata: "2026 · base n 1,000 · +/- 3.4%",
              source_wave_id: "2026-044",
              report_title: "Verasight Client Omnibus Survey #2026-044",
              note: null,
              source_url:
                "https://reports.verasight.io/r/omnibus-2026-044#q-1-1",
              source_status: "linked",
              source_label: "View source data",
            },
          ],
          sections: [],
        },
      ],
    },
    ...overrides,
  };
}

describe("parseManifest", () => {
  it("parses published pages, preserves verbatim question wording and exact weighted shares, and indexes by slug, question_id, and URL", () => {
    const manifest = parseManifest(makeRawManifest());

    expect(manifest.pageCount).toBe(2);
    expect(manifest.waveCount).toBe(2);
    expect(manifest.generatedAt).toBe("2026-12-16T18:02:10.328Z");

    const social = manifest.getByIdentifier("social-media-time-people-want-back");
    expect(social).toBeDefined();
    expect(social?.pageKind).toBe("featured_topic");
    expect(social?.primaryQuestion.title).toBe(
      "Overall, would you like to spend more time or less time on each of these? Item: Instagram",
    );
    expect(social?.primaryQuestion.options[1]?.weighted_share).toBeCloseTo(
      0.461910165,
      6,
    );
    expect(social?.population).toBe(
      "U.S. adults who use each platform in a typical week",
    );
    expect(social?.hasCrosstabs).toBe(false);

    // Lookup by question_id and canonical URL (with or without trailing slash)
    expect(manifest.getByIdentifier("2026-257_q5_2")?.slug).toBe(
      "social-media-time-people-want-back",
    );
    expect(
      manifest.getByIdentifier(
        "https://data.verasight.io/culture/social-media-time-people-want-back",
      )?.slug,
    ).toBe("social-media-time-people-want-back");

    // Published crosstab data_block is surfaced in the crosstabs slot
    const aiPage = manifest.getByIdentifier("adults-views-on-ai-in-elections");
    expect(aiPage?.hasCrosstabs).toBe(true);
    expect(aiPage?.crosstabs).toHaveLength(1);
    expect(aiPage?.crosstabs[0]?.dimension).toBe("age_bucket");
  });

  it("rejects malformed manifests with a clear schema error", () => {
    expect(() => parseManifest({ bad: true })).toThrow();
  });
});
