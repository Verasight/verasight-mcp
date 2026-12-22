import {
  formatSharePercent,
  type NormalizedFinding,
} from "../data/manifest-loader.js";
import type { CategorySlug, PageKind } from "../data/manifest-schema.js";
import type { DataSnapshot } from "../data/store.js";

export interface SearchFindingsArgs {
  query: string;
  category?: CategorySlug;
  date_from?: string;
  date_to?: string;
  page_kind?: PageKind;
  limit?: number;
}

export interface SearchFindingSummary {
  slug: string;
  title: string;
  page_kind: PageKind;
  category: string;
  category_slug: CategorySlug;
  field_dates: { start: string; end: string };
  population: string;
  is_subsample_or_split: boolean;
  base_n: number;
  margin_of_error: string;
  topline_preview: string;
  url: string;
  has_crosstabs: boolean;
}

export interface SearchFindingsResponse {
  query: string;
  total_matches: number;
  returned_count: number;
  recency_boost_applied: boolean;
  manifest_generated_at: string;
  matches: SearchFindingSummary[];
  refusal_hint: string | null;
}

export interface GetFindingArgs {
  slug: string;
}

export interface GetFindingOptionOutput {
  label: string;
  weighted_share: number;
  weighted_share_percent: string;
  unweighted_n: number | null;
}

export interface GetFindingQuestionOutput {
  question_id: string;
  source_wave_id: string;
  question_wording: string;
  context: string | null;
  full_question_prompt: string;
  field_dates: { start: string; end: string };
  base_n: number;
  margin_of_error: string;
  module_name: string | null;
  canonical_url: string | null;
  options: GetFindingOptionOutput[];
}

export type GetFindingResponse =
  | {
      found: true;
      slug: string;
      title: string;
      page_kind: PageKind;
      category: string;
      category_slug: CategorySlug;
      dek: string;
      summary: string[];
      response_mode: string | null;
      population: string;
      is_subsample_or_split: boolean;
      population_note: string | null;
      field_dates: { start: string; end: string };
      base_n: number;
      margin_of_error: string;
      report_title: string | null;
      source_report_url: string | null;
      url: string;
      markdown_url: string;
      source_questions: GetFindingQuestionOutput[];
      has_crosstabs: boolean;
      crosstabs: NormalizedFinding["crosstabs"];
      crosstab_availability_note: string;
      media_coverage: Array<{
        publisher: string;
        title: string;
        url: string;
        published_date: string | null;
      }>;
      citation: string;
    }
  | {
      found: false;
      requested_identifier: string;
      message: string;
    };

export interface ListTopicsAndWavesArgs {
  category?: CategorySlug;
  limit?: number;
}

export interface ListTopicsAndWavesResponse {
  totals: {
    page_count: number;
    featured_topic_count: number;
    standalone_question_count: number;
    wave_count: number;
    manifest_generated_at: string;
  };
  categories: Array<{
    slug: CategorySlug;
    name: string;
    label: string;
    page_count: number;
    featured_topic_count: number;
    standalone_question_count: number;
  }>;
  recent_waves: Array<{
    wave_id: string;
    field_dates: { start: string; end: string };
    report_titles: string[];
    page_count: number;
    featured_topic_count: number;
    standalone_question_count: number;
    categories: CategorySlug[];
  }>;
  featured_topics: Array<{
    slug: string;
    title: string;
    category: string;
    category_slug: CategorySlug;
    field_dates: { start: string; end: string };
    population: string;
    base_n: number;
    url: string;
  }>;
}

export interface SearchSelfServeDocsArgs {
  query: string;
  limit?: number;
}

export interface SearchSelfServeDocsResponse {
  query: string;
  returned_count: number;
  docs_home_url: string;
  matches: Array<{
    page_title: string;
    heading: string;
    url: string;
    page_url: string;
    excerpt: string;
  }>;
  refusal_hint: string | null;
}

function buildCitation(finding: NormalizedFinding): string {
  const reportPart = finding.reportTitle ? ` (${finding.reportTitle})` : "";
  const dates = `${finding.fieldDates.start} to ${finding.fieldDates.end}`;
  const sourcePart = finding.sourceReportUrl
    ? ` Source report: ${finding.sourceReportUrl}`
    : "";
  return `Verasight Data Library${reportPart}, "${finding.title}", fielded ${dates}, ${finding.population}, n = ${finding.baseN}, margin of error ${finding.marginOfError}. ${finding.url}${sourcePart}`;
}

export function handleSearchFindings(
  snapshot: DataSnapshot,
  args: SearchFindingsArgs,
): SearchFindingsResponse {
  const limit = Math.max(1, Math.min(10, args.limit ?? 5));
  const result = snapshot.findingsIndex.search({
    query: args.query,
    category: args.category,
    dateFrom: args.date_from,
    dateTo: args.date_to,
    pageKind: args.page_kind,
    limit,
  });

  const matches: SearchFindingSummary[] = result.matches.map(({ finding }) => ({
    slug: finding.slug,
    title: finding.title,
    page_kind: finding.pageKind,
    category: finding.category,
    category_slug: finding.categorySlug,
    field_dates: finding.fieldDates,
    population: finding.population,
    is_subsample_or_split: finding.isSubsampleOrSplit,
    base_n: finding.baseN,
    margin_of_error: finding.marginOfError,
    topline_preview: finding.toplinePreview,
    url: finding.url,
    has_crosstabs: finding.hasCrosstabs,
  }));

  const refusalHint =
    matches.length === 0
      ? "No published Verasight Data Library finding matched this query and filter combination. State clearly that Verasight has no published data on this topic or time window rather than guessing or substituting outside figures."
      : null;

  return {
    query: args.query,
    total_matches: result.totalMatches,
    returned_count: matches.length,
    recency_boost_applied: result.recencyBoostApplied,
    manifest_generated_at: snapshot.manifest.generatedAt,
    matches,
    refusal_hint: refusalHint,
  };
}

export function handleGetFinding(
  snapshot: DataSnapshot,
  args: GetFindingArgs,
): GetFindingResponse {
  const finding = snapshot.manifest.getByIdentifier(args.slug);
  if (!finding) {
    return {
      found: false,
      requested_identifier: args.slug,
      message:
        "No published Verasight Data Library finding exists for that slug, question ID, or URL. Use search_findings to locate a published page, or state that Verasight has no published finding for it.",
    };
  }

  const sourceQuestions: GetFindingQuestionOutput[] =
    finding.sourceQuestions.map((sq) => ({
      question_id: sq.question_id,
      source_wave_id: sq.source_wave_id,
      question_wording: sq.title,
      context: sq.context ?? null,
      full_question_prompt: sq.context
        ? `${sq.context.trim()} ${sq.title}`
        : sq.title,
      field_dates: sq.methodology.field_dates,
      base_n: sq.methodology.base_n,
      margin_of_error: sq.methodology.margin_of_error,
      module_name: sq.methodology.module_name ?? null,
      canonical_url: sq.canonical_url ?? null,
      options: sq.options.map((opt) => ({
        label: opt.label,
        weighted_share: opt.weighted_share,
        weighted_share_percent: formatSharePercent(opt.weighted_share),
        unweighted_n: opt.unweighted_n ?? null,
      })),
    }));

  const hasCellLevelCrosstabs = finding.crosstabs.some(
    (c) => (c.cells?.length ?? 0) > 0,
  );
  const crosstabNote = finding.hasCrosstabs
    ? hasCellLevelCrosstabs
      ? `Published crosstab breakdowns on this page cover: ${finding.crosstabs.map((c) => c.dimension).join(", ")}. Do not invent or extrapolate other demographic subgroups.`
      : `This page includes a published summary crosstab callout for ${finding.crosstabs.map((c) => c.dimension).join(", ")} without full subgroup cell tables. Cite only the published callout text and do not invent missing subgroup percentages.`
    : "Only national topline results (for the stated screened population) are published on this page. Do not fabricate demographic subgroup splits (such as by party, gender, age, income, or region).";

  const populationNote =
    finding.isSubsampleOrSplit && finding.population === "U.S. adults"
      ? `This question's base (n = ${finding.baseN}) is smaller than the full survey wave; check dek and question context to confirm whether respondents were a random split-sample module of U.S. adults or a screened subgroup.`
      : null;

  return {
    found: true,
    slug: finding.slug,
    title: finding.title,
    page_kind: finding.pageKind,
    category: finding.category,
    category_slug: finding.categorySlug,
    dek: finding.dek,
    summary: finding.summary,
    response_mode: finding.responseMode,
    population: finding.population,
    is_subsample_or_split: finding.isSubsampleOrSplit,
    population_note: populationNote,
    field_dates: finding.fieldDates,
    base_n: finding.baseN,
    margin_of_error: finding.marginOfError,
    report_title: finding.reportTitle,
    source_report_url: finding.sourceReportUrl,
    url: finding.url,
    markdown_url: finding.markdownUrl,
    source_questions: sourceQuestions,
    has_crosstabs: finding.hasCrosstabs,
    crosstabs: finding.crosstabs,
    crosstab_availability_note: crosstabNote,
    media_coverage: finding.mediaCoverage.map((m) => ({
      publisher: m.publisher,
      title: m.title,
      url: m.url,
      published_date: m.published_date ?? null,
    })),
    citation: buildCitation(finding),
  };
}

export function handleListTopicsAndWaves(
  snapshot: DataSnapshot,
  args: ListTopicsAndWavesArgs,
): ListTopicsAndWavesResponse {
  const limit = Math.max(1, Math.min(30, args.limit ?? 10));
  const { manifest } = snapshot;

  const categoryCounts = new Map<
    CategorySlug,
    { total: number; featured: number; standalone: number }
  >();
  for (const cat of manifest.categories) {
    categoryCounts.set(cat.slug, { total: 0, featured: 0, standalone: 0 });
  }
  for (const f of manifest.findings) {
    const bucket = categoryCounts.get(f.categorySlug);
    if (bucket) {
      bucket.total += 1;
      if (f.pageKind === "featured_topic") bucket.featured += 1;
      else bucket.standalone += 1;
    }
  }

  const categories = manifest.categories.map((cat) => {
    const counts = categoryCounts.get(cat.slug) ?? {
      total: 0,
      featured: 0,
      standalone: 0,
    };
    return {
      slug: cat.slug,
      name: cat.name,
      label: cat.label,
      page_count: counts.total,
      featured_topic_count: counts.featured,
      standalone_question_count: counts.standalone,
    };
  });

  const filteredWaves = args.category
    ? manifest.waves.filter((w) => w.categories.includes(args.category!))
    : manifest.waves;

  const recentWaves = filteredWaves.slice(0, limit).map((w) => ({
    wave_id: w.waveId,
    field_dates: w.fieldDates,
    report_titles: w.reportTitles,
    page_count: w.pageCount,
    featured_topic_count: w.featuredTopicCount,
    standalone_question_count: w.standaloneQuestionCount,
    categories: w.categories,
  }));

  const featuredTopics = manifest.findings
    .filter(
      (f) =>
        f.pageKind === "featured_topic" &&
        (!args.category || f.categorySlug === args.category),
    )
    .sort((a, b) => b.fieldDates.end.localeCompare(a.fieldDates.end))
    .slice(0, limit)
    .map((f) => ({
      slug: f.slug,
      title: f.title,
      category: f.category,
      category_slug: f.categorySlug,
      field_dates: f.fieldDates,
      population: f.population,
      base_n: f.baseN,
      url: f.url,
    }));

  return {
    totals: {
      page_count: manifest.pageCount,
      featured_topic_count: manifest.featuredTopicCount,
      standalone_question_count: manifest.standaloneQuestionCount,
      wave_count: manifest.waveCount,
      manifest_generated_at: manifest.generatedAt,
    },
    categories,
    recent_waves: recentWaves,
    featured_topics: featuredTopics,
  };
}

function makeExcerpt(content: string, maxChars = 3200): string {
  const cleaned = content.replace(/\n{3,}/g, "\n\n").trim();
  if (cleaned.length <= maxChars) return cleaned;
  return `${cleaned.slice(0, maxChars).trimEnd()}...`;
}

export function handleSearchSelfServeDocs(
  snapshot: DataSnapshot,
  args: SearchSelfServeDocsArgs,
): SearchSelfServeDocsResponse {
  const limit = Math.max(1, Math.min(10, args.limit ?? 5));
  const results = snapshot.docsIndex.search({ query: args.query, limit });

  const matches = results.map(({ section }) => ({
    page_title: section.pageTitle,
    heading: section.heading,
    url: section.url,
    page_url: section.pageUrl,
    excerpt: makeExcerpt(section.content),
  }));

  return {
    query: args.query,
    returned_count: matches.length,
    docs_home_url: "https://www.verasight.io/docs",
    matches,
    refusal_hint:
      matches.length === 0
        ? "No Verasight Self-Serve documentation section matched this query. State clearly that the documentation does not cover it rather than guessing."
        : null,
  };
}
