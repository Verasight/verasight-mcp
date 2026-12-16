import {
  RawManifestSchema,
  type CategoryInfo,
  type CategorySlug,
  type PageKind,
  type PublishedCrosstab,
  type RawPage,
  type SourceQuestion,
} from "./manifest-schema.js";

export interface NormalizedFinding {
  slug: string;
  route: string;
  url: string;
  markdownUrl: string;
  pageKind: PageKind;
  template: string;
  category: string;
  categoryLabel: string;
  categorySlug: CategorySlug;
  title: string;
  dek: string;
  summary: string[];
  responseMode: string | null;
  sourceWaveIds: string[];
  citationSourceQuestionId: string;
  primaryQuestion: SourceQuestion;
  sourceQuestions: SourceQuestion[];
  fieldDates: {
    start: string;
    end: string;
  };
  baseN: number;
  marginOfError: string;
  population: string;
  isSubsampleOrSplit: boolean;
  reportTitle: string | null;
  sourceReportUrl: string | null;
  sourceStatus: string;
  hasCrosstabs: boolean;
  crosstabs: PublishedCrosstab[];
  dataBlocks: RawPage["data_blocks"];
  sections: RawPage["sections"];
  mediaCoverage: RawPage["media_coverage"];
  toplinePreview: string;
}

export interface WaveSummary {
  waveId: string;
  fieldDates: {
    start: string;
    end: string;
  };
  pageCount: number;
  featuredTopicCount: number;
  standaloneQuestionCount: number;
  categories: CategorySlug[];
  reportTitles: string[];
  maxBaseN: number;
}

export interface ParsedManifest {
  schemaVersion: string;
  siteUrl: string;
  generatedAt: string;
  pageCount: number;
  featuredTopicCount: number;
  standaloneQuestionCount: number;
  waveCount: number;
  categories: CategoryInfo[];
  findings: NormalizedFinding[];
  waves: WaveSummary[];
  getByIdentifier(identifier: string): NormalizedFinding | undefined;
}

export function formatSharePercent(share: number): string {
  return `${(share * 100).toFixed(1)}%`;
}

export function extractPopulation(
  page: RawPage,
  primaryQuestion: SourceQuestion,
): string {
  if (primaryQuestion.methodology.population) {
    return primaryQuestion.methodology.population;
  }

  const dek = page.dek.trim();

  // Case 1: Explicit leading "Among <population>," in dek (allowing U.S. abbreviations and age digits)
  const amongMatch = dek.match(/^Among\s+([^,;]+?)[,;]/i);
  if (amongMatch?.[1]) {
    const candidate = amongMatch[1].trim();
    if (candidate.length >= 6 && candidate.length <= 120) {
      return candidate;
    }
  }

  // Case 2: Explicit screened population phrase in dek (e.g., "Most Americans who don't own cryptocurrency want...")
  const screenedMatch = dek.match(
    /\b((?:U\.S\. adults|American adults|Americans|adults)\s+who\s+[^,;.(]+?)\s+(?:say|want|call|report|count|would|wouldn't|favor|oppose|think|are|were|feel|believe|rate|expect|plan|trust|view|find|agree|disagree|cite|experience)\b/i,
  );
  if (screenedMatch?.[1]) {
    const candidate = screenedMatch[1].trim();
    if (candidate.length >= 10 && candidate.length <= 120) {
      return candidate;
    }
  }

  // Case 3: Registered voters / likely voters
  if (/\bregistered voters\b/i.test(dek)) {
    return "U.S. registered voters";
  }
  if (/\blikely voters\b/i.test(dek)) {
    return "U.S. likely voters";
  }

  return "U.S. adults";
}

function buildToplinePreview(primaryQuestion: SourceQuestion): string {
  const sorted = [...primaryQuestion.options].sort(
    (a, b) => b.weighted_share - a.weighted_share,
  );
  return sorted
    .slice(0, 3)
    .map((o) => `${o.label}: ${formatSharePercent(o.weighted_share)}`)
    .join("; ");
}

function collectCrosstabs(page: RawPage): PublishedCrosstab[] {
  const fromSlot = page.crosstabs ?? [];
  const fromBlocks: PublishedCrosstab[] = page.data_blocks
    .filter((block) => Boolean(block.dimension))
    .map((block) => ({
      dimension: block.dimension as string,
      title: block.title ?? null,
      context: block.context ?? null,
      metadata: block.metadata ?? null,
      question_ids: block.question_ids,
      source_url: block.source_url ?? null,
      cells: block.cells,
    }));

  return [...fromSlot, ...fromBlocks];
}

function normalizeIdentifierKey(input: string): string {
  return input.trim().toLowerCase().replace(/\/+$/, "");
}

export function parseManifest(raw: unknown): ParsedManifest {
  const parsed = RawManifestSchema.parse(raw);

  const rawPages: RawPage[] = [
    ...parsed.pages.featured_topics,
    ...parsed.pages.standalone_questions,
  ];

  // First pass: compute wave max base_n and wave metadata
  const waveAcc = new Map<
    string,
    {
      waveId: string;
      start: string;
      end: string;
      pageCount: number;
      featuredTopicCount: number;
      standaloneQuestionCount: number;
      categories: Set<CategorySlug>;
      reportTitles: Set<string>;
      maxBaseN: number;
    }
  >();

  for (const page of rawPages) {
    for (const sq of page.source_questions) {
      const existing = waveAcc.get(sq.source_wave_id);
      if (!existing) {
        waveAcc.set(sq.source_wave_id, {
          waveId: sq.source_wave_id,
          start: sq.methodology.field_dates.start,
          end: sq.methodology.field_dates.end,
          pageCount: 0,
          featuredTopicCount: 0,
          standaloneQuestionCount: 0,
          categories: new Set(),
          reportTitles: new Set(),
          maxBaseN: sq.methodology.base_n,
        });
      } else {
        if (sq.methodology.field_dates.start < existing.start) {
          existing.start = sq.methodology.field_dates.start;
        }
        if (sq.methodology.field_dates.end > existing.end) {
          existing.end = sq.methodology.field_dates.end;
        }
        if (sq.methodology.base_n > existing.maxBaseN) {
          existing.maxBaseN = sq.methodology.base_n;
        }
      }
    }
  }

  // Second pass: normalize findings & populate wave counts
  const findings: NormalizedFinding[] = [];
  const bySlug = new Map<string, NormalizedFinding>();
  const byQuestionId = new Map<string, NormalizedFinding>();
  const byUrlOrRoute = new Map<string, NormalizedFinding>();

  for (const page of rawPages) {
    const primaryQuestion =
      page.source_questions.find(
        (sq) => sq.question_id === page.citation_source_question_id,
      ) ?? page.source_questions[0]!;

    const primaryWaveId = primaryQuestion.source_wave_id;
    const waveEntry = waveAcc.get(primaryWaveId);
    if (waveEntry) {
      waveEntry.pageCount += 1;
      if (page.page_kind === "featured_topic") {
        waveEntry.featuredTopicCount += 1;
      } else {
        waveEntry.standaloneQuestionCount += 1;
      }
      waveEntry.categories.add(page.category_slug);
    }

    for (const block of page.data_blocks) {
      if (block.source_wave_id && block.report_title) {
        waveAcc.get(block.source_wave_id)?.reportTitles.add(block.report_title);
      }
    }

    const matchingBlock =
      page.data_blocks.find(
        (b) =>
          b.report_title &&
          b.question_ids.includes(primaryQuestion.question_id),
      ) ?? page.data_blocks.find((b) => Boolean(b.report_title));

    const crosstabs = collectCrosstabs(page);
    const waveMaxBaseN = waveEntry?.maxBaseN ?? primaryQuestion.methodology.base_n;
    const population = extractPopulation(page, primaryQuestion);
    const isSubsampleOrSplit =
      primaryQuestion.methodology.base_n < waveMaxBaseN * 0.9 ||
      population !== "U.S. adults";

    const finding: NormalizedFinding = {
      slug: page.slug,
      route: page.route,
      url: page.url,
      markdownUrl: page.markdown_url,
      pageKind: page.page_kind,
      template: page.template,
      category: page.category,
      categoryLabel: page.category_label,
      categorySlug: page.category_slug,
      title: page.title,
      dek: page.dek,
      summary: page.summary,
      responseMode: page.tags.response_mode ?? null,
      sourceWaveIds: page.tags.source_wave_ids,
      citationSourceQuestionId: page.citation_source_question_id,
      primaryQuestion,
      sourceQuestions: page.source_questions,
      fieldDates: primaryQuestion.methodology.field_dates,
      baseN: primaryQuestion.methodology.base_n,
      marginOfError: primaryQuestion.methodology.margin_of_error,
      population,
      isSubsampleOrSplit,
      reportTitle: matchingBlock?.report_title ?? null,
      sourceReportUrl:
        primaryQuestion.canonical_url ?? matchingBlock?.source_url ?? null,
      sourceStatus: primaryQuestion.source_status,
      hasCrosstabs: crosstabs.length > 0,
      crosstabs,
      dataBlocks: page.data_blocks,
      sections: page.sections,
      mediaCoverage: page.media_coverage,
      toplinePreview: buildToplinePreview(primaryQuestion),
    };

    findings.push(finding);
    bySlug.set(normalizeIdentifierKey(finding.slug), finding);
    byUrlOrRoute.set(normalizeIdentifierKey(finding.url), finding);
    byUrlOrRoute.set(normalizeIdentifierKey(finding.route), finding);
    byUrlOrRoute.set(normalizeIdentifierKey(finding.markdownUrl), finding);

    // Prefer featured_topic or standalone_question matching citation_source_question_id
    for (const qid of page.source_question_ids) {
      const key = normalizeIdentifierKey(qid);
      const existing = byQuestionId.get(key);
      if (
        !existing ||
        (finding.pageKind === "standalone_question" &&
          finding.citationSourceQuestionId === qid)
      ) {
        byQuestionId.set(key, finding);
      }
    }
  }

  const waves: WaveSummary[] = [...waveAcc.values()]
    .map((w) => ({
      waveId: w.waveId,
      fieldDates: { start: w.start, end: w.end },
      pageCount: w.pageCount,
      featuredTopicCount: w.featuredTopicCount,
      standaloneQuestionCount: w.standaloneQuestionCount,
      categories: [...w.categories].sort(),
      reportTitles: [...w.reportTitles].sort(),
      maxBaseN: w.maxBaseN,
    }))
    .sort((a, b) => b.fieldDates.end.localeCompare(a.fieldDates.end));

  function getByIdentifier(identifier: string): NormalizedFinding | undefined {
    const key = normalizeIdentifierKey(identifier);
    if (!key) return undefined;

    const direct =
      bySlug.get(key) ?? byQuestionId.get(key) ?? byUrlOrRoute.get(key);
    if (direct) return direct;

    // Handle trailing /index.html.md or path-only slug suffix
    const cleanedPath = key
      .replace(/^https?:\/\/[^/]+/, "")
      .replace(/\/index\.html\.md$/, "");
    if (byUrlOrRoute.has(cleanedPath)) {
      return byUrlOrRoute.get(cleanedPath);
    }

    const lastSegment = cleanedPath.split("/").filter(Boolean).pop();
    if (lastSegment && bySlug.has(lastSegment)) {
      return bySlug.get(lastSegment);
    }

    return undefined;
  }

  return {
    schemaVersion: parsed.schema_version,
    siteUrl: parsed.site_url,
    generatedAt: parsed.generated_at,
    pageCount: findings.length,
    featuredTopicCount: parsed.pages.featured_topics.length,
    standaloneQuestionCount: parsed.pages.standalone_questions.length,
    waveCount: waves.length,
    categories: parsed.categories,
    findings,
    waves,
    getByIdentifier,
  };
}
