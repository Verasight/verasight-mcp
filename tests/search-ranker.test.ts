import { describe, expect, it } from "vitest";
import { parseManifest } from "../src/data/manifest-loader.js";
import { parseSelfServeDocs } from "../src/data/docs-loader.js";
import {
  createDocsIndex,
  createFindingsIndex,
} from "../src/search/ranker.js";

function makePage(opts: {
  slug: string;
  page_kind?: "featured_topic" | "standalone_question";
  category?: string;
  category_slug?: "ai" | "culture" | "health" | "money" | "politics" | "sports";
  title: string;
  dek: string;
  questionTitle: string;
  waveId: string;
  start: string;
  end: string;
  baseN?: number;
  options?: Array<{ label: string; weighted_share: number; unweighted_n: number }>;
}) {
  const pageKind = opts.page_kind ?? "standalone_question";
  const categorySlug = opts.category_slug ?? "culture";
  const category = opts.category ?? "Culture";
  const qid = `${opts.waveId}_${opts.slug.replace(/-/g, "_")}`;
  return {
    page_kind: pageKind,
    template: pageKind === "featured_topic" ? "feature_article" : "question_readout",
    slug: opts.slug,
    route: `/${categorySlug}/${opts.slug}`,
    url: `https://data.verasight.io/${categorySlug}/${opts.slug}/`,
    markdown_url: `https://data.verasight.io/${categorySlug}/${opts.slug}/index.html.md`,
    category,
    category_label: category,
    category_slug: categorySlug,
    title: opts.title,
    dek: opts.dek,
    summary: [opts.dek],
    tags: {
      page_kind: pageKind,
      template: pageKind === "featured_topic" ? "feature_article" : "question_readout",
      category,
      category_label: category,
      category_slug: categorySlug,
      url_slug: opts.slug,
      response_mode: "single_choice",
      rendered_wave_id: opts.waveId,
      source_wave_ids: [opts.waveId],
      question_count: 1,
      evidence_count: 1,
    },
    source_question_ids: [qid],
    source_questions: [
      {
        question_id: qid,
        source_wave_id: opts.waveId,
        source_question_id: qid,
        title: opts.questionTitle,
        context: null,
        canonical_url: `https://reports.verasight.io/r/${opts.waveId}#q-1`,
        source_status: "linked",
        methodology: {
          field_dates: { start: opts.start, end: opts.end },
          base_n: opts.baseN ?? 1000,
          margin_of_error: "+/- 3.4%",
          module_name: "Omnibus",
        },
        options: opts.options ?? [
          { label: "Yes", weighted_share: 0.6, unweighted_n: 600 },
          { label: "No", weighted_share: 0.4, unweighted_n: 400 },
        ],
      },
    ],
    source_links: [
      {
        question_id: qid,
        source_wave_id: opts.waveId,
        source_question_id: qid,
        canonical_url: `https://reports.verasight.io/r/${opts.waveId}#q-1`,
        source_status: "linked",
      },
    ],
    media_coverage: [],
    citation_source_question_id: qid,
    data_blocks: [],
    sections: [],
  };
}

function makeFixtureManifest() {
  return parseManifest({
    schema_version: "site-output.v1",
    site_url: "https://data.verasight.io",
    generated_at: "2026-12-16T18:02:10.328Z",
    artifact_type: "site_output_manifest",
    source_wave_ids: ["2024-010", "2026-273", "2026-044"],
    summary: {
      category_count: 3,
      featured_topic_count: 1,
      standalone_question_count: 3,
      page_count: 4,
    },
    categories: [
      { name: "AI & Tech", label: "AI & Tech", slug: "ai" },
      { name: "Culture", label: "Culture", slug: "culture" },
      { name: "Health", label: "Health", slug: "health" },
    ],
    pages: {
      featured_topics: [
        makePage({
          slug: "overdose-response-readiness",
          page_kind: "featured_topic",
          category: "Health",
          category_slug: "health",
          title: "Most Americans would carry Narcan if trained",
          dek: "Among U.S. adults, 62% say they would carry naloxone if given free training.",
          questionTitle: "Would you carry naloxone (Narcan) to reverse an opioid overdose?",
          waveId: "2026-273",
          start: "2026-11-23",
          end: "2026-12-02",
        }),
      ],
      standalone_questions: [
        makePage({
          slug: "people-said-rain-ruined-plans",
          category: "Culture",
          category_slug: "culture",
          title: "Many people said rain delayed their weekend plans",
          dek: "Half of U.S. adults said daily rain paid a toll on outdoor plans.",
          questionTitle: "Has rain delayed your outdoor plans in the past month?",
          waveId: "2024-010",
          start: "2024-05-01",
          end: "2024-05-05",
        }),
        makePage({
          slug: "older-ai-chatbot-survey",
          category: "AI & Tech",
          category_slug: "ai",
          title: "Views on AI chatbots in daily work",
          dek: "Among U.S. adults, 30% used an AI chatbot at work in 2024.",
          questionTitle: "Have you used an AI chatbot for work?",
          waveId: "2024-010",
          start: "2024-05-01",
          end: "2024-05-05",
        }),
        makePage({
          slug: "recent-ai-chatbot-elections",
          category: "AI & Tech",
          category_slug: "ai",
          title: "Views on AI chatbots in the 2026 elections",
          dek: "Among U.S. adults, 63.2% are uncomfortable using an AI chatbot for voting.",
          questionTitle: "How comfortable are you using an AI chatbot to choose a candidate?",
          waveId: "2026-044",
          start: "2026-03-06",
          end: "2026-03-16",
        }),
      ],
    },
  });
}

describe("createFindingsIndex", () => {
  it("enforces token boundaries so short token 'ai' never matches 'said', 'rain', or 'paid'", () => {
    const index = createFindingsIndex(makeFixtureManifest());
    const results = index.search({ query: "ai" });

    expect(results.matches.length).toBe(2);
    expect(results.matches.map((m) => m.finding.slug)).not.toContain(
      "people-said-rain-ruined-plans",
    );
  });

  it("applies recency boost for 'latest' queries and supports category, page_kind, and date filters", () => {
    const index = createFindingsIndex(makeFixtureManifest());

    const latestAi = index.search({ query: "latest AI chatbot" });
    expect(latestAi.matches[0]?.finding.slug).toBe(
      "recent-ai-chatbot-elections",
    );

    const dateFiltered = index.search({
      query: "AI chatbot",
      dateFrom: "2026-01-01",
    });
    expect(dateFiltered.matches.map((m) => m.finding.slug)).toEqual([
      "recent-ai-chatbot-elections",
    ]);

    const kindFiltered = index.search({
      query: "narcan",
      pageKind: "featured_topic",
      category: "health",
    });
    expect(kindFiltered.matches.map((m) => m.finding.slug)).toEqual([
      "overdose-response-readiness",
    ]);
  });

  it("returns empty matches when a topic does not exist in the library or names an uncovered future year", () => {
    const index = createFindingsIndex(makeFixtureManifest());
    const results = index.search({ query: "martian real estate mortgage rates" });
    expect(results.matches).toHaveLength(0);

    const futureForecast = index.search({
      query: "2032 AI chatbot election forecast",
    });
    expect(futureForecast.matches).toHaveLength(0);
  });

  it("matches morphological synonym pairs on 2-term queries such as 'loneliness lonely' and 'cryptocurrency ownership'", () => {
    const manifest = parseManifest({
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
        { name: "AI & Tech", label: "AI & Tech", slug: "ai" },
        { name: "Culture", label: "Culture", slug: "culture" },
      ],
      pages: {
        featured_topics: [
          makePage({
            slug: "loneliness-in-america",
            page_kind: "featured_topic",
            category: "Culture",
            category_slug: "culture",
            title: "About half of Americans report feeling left out, isolated or short on company",
            dek: "Measures of social isolation and companionship across U.S. adults.",
            questionTitle: "How often do you feel that you lack companionship?",
            waveId: "2026-257",
            start: "2026-09-23",
            end: "2026-09-25",
          }),
        ],
        standalone_questions: [
          makePage({
            slug: "70-of-americans-wouldnt-consider-owning-cryptocurrency",
            category: "AI & Tech",
            category_slug: "ai",
            title: "70% of Americans who don't own crypto wouldn't consider owning it",
            dek: "Among Americans who don't own cryptocurrency, 70.3% would never consider owning it.",
            questionTitle: "Would you ever consider owning any type of cryptocurrency?",
            waveId: "2026-044",
            start: "2026-03-06",
            end: "2026-03-16",
            baseN: 807,
          }),
        ],
      },
    });
    const index = createFindingsIndex(manifest);

    const lonelyHits = index.search({ query: "loneliness lonely" });
    expect(lonelyHits.matches.map((m) => m.finding.slug)).toContain(
      "loneliness-in-america",
    );

    const cryptoHits = index.search({ query: "cryptocurrency ownership" });
    expect(cryptoHits.matches.map((m) => m.finding.slug)).toContain(
      "70-of-americans-wouldnt-consider-owning-cryptocurrency",
    );
  });
});

describe("createDocsIndex", () => {
  it("ranks matching Self-Serve documentation sections with verified URLs", () => {
    const docs = parseSelfServeDocs(`# Pricing and payment

> Per-respondent pricing.

Source: https://www.verasight.io/docs/run-your-study/pricing-and-payment

## Pricing grid

Standard general population samples start at $2.50 per complete.

# Survey weights

> Iterative raking weights.

Source: https://www.verasight.io/docs/data-and-methods/survey-weights

## Weighting benchmarks

Verasight weights U.S. adult samples to CPS benchmarks.
`);
    const index = createDocsIndex(docs);
    const res = index.search({ query: "survey weighting CPS benchmarks" });
    expect(res[0]?.section.pageUrl).toBe(
      "https://www.verasight.io/docs/data-and-methods/survey-weights",
    );
  });

  it("matches minimum and maximum sample size queries to sections stating 100 to 2,000 respondents", () => {
    const docs = parseSelfServeDocs(`# Choose a sample type

> Pick the right sample for your study.

Source: https://www.verasight.io/docs/run-your-study/choose-a-sample-type

## Where to start

Choose Nationally Representative, Validated Voters, Targeted Demographics, or Convenience.

Each survey can have 100 to 2,000 respondents.

# Fielding and sample size

> How long surveys stay open.

Source: https://www.verasight.io/docs/run-your-study/fielding-and-sample-size

## Automatic extensions

Surveys extend automatically after 48 hours.
`);
    const index = createDocsIndex(docs);
    const res = index.search({ query: "sample types minimum maximum sample size" });
    expect(res[0]?.section.heading).toBe("Where to start");
    expect(res[0]?.section.content).toContain("100 to 2,000 respondents");
  });
});
