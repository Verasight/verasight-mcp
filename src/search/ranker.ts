import type { DocSection, ParsedSelfServeDocs } from "../data/docs-loader.js";
import type {
  NormalizedFinding,
  ParsedManifest,
} from "../data/manifest-loader.js";
import type { CategorySlug, PageKind } from "../data/manifest-schema.js";

const STOPWORDS = new Set([
  "a",
  "an",
  "and",
  "are",
  "as",
  "at",
  "be",
  "been",
  "being",
  "but",
  "by",
  "can",
  "could",
  "did",
  "do",
  "does",
  "for",
  "from",
  "had",
  "has",
  "have",
  "how",
  "i",
  "if",
  "in",
  "into",
  "is",
  "it",
  "its",
  "just",
  "many",
  "may",
  "me",
  "more",
  "most",
  "much",
  "my",
  "no",
  "not",
  "of",
  "on",
  "or",
  "our",
  "out",
  "over",
  "say",
  "says",
  "should",
  "so",
  "some",
  "such",
  "than",
  "that",
  "the",
  "their",
  "them",
  "then",
  "there",
  "these",
  "they",
  "this",
  "those",
  "to",
  "too",
  "up",
  "was",
  "we",
  "were",
  "what",
  "when",
  "where",
  "which",
  "who",
  "whom",
  "why",
  "will",
  "with",
  "would",
  "you",
  "your",
  "about",
  "think",
  "feel",
  "believe",
  "know",
]);

const META_QUERY_TERMS = new Set([
  "verasight",
  "survey",
  "poll",
  "polling",
  "data",
  "finding",
  "library",
  "question",
  "study",
  "report",
  "result",
  "statistic",
  "number",
  "percentage",
  "share",
  "american",
  "adult",
  "people",
  "respondent",
  "latest",
  "recent",
  "newest",
  "current",
  "new",
  "trend",
  "change",
  "compare",
  "comparison",
  "history",
  "historical",
]);

const RECENCY_PATTERN =
  /\b(latest|recent|recently|newest|most recent|current|currently|this year|2026)\b/i;

function normalizeToken(raw: string): string {
  let token = raw.toLowerCase().replace(/^['’]+|['’]+$/g, "");
  token = token.replace(/['’]s$/g, "");
  if (
    token.length >= 4 &&
    token.endsWith("ies") &&
    !token.endsWith("series")
  ) {
    return `${token.slice(0, -3)}y`;
  }
  if (
    token.length >= 4 &&
    token.endsWith("s") &&
    !token.endsWith("ss") &&
    !token.endsWith("us") &&
    !token.endsWith("is") &&
    !token.endsWith("ics")
  ) {
    return token.slice(0, -1);
  }
  return token;
}

const PHRASE_EXPANSIONS: ReadonlyArray<{
  pattern: RegExp;
  addTerms: string[];
  dropTerms?: string[];
}> = [
  { pattern: /\bcost of living\b/i, addTerms: ["rising", "price", "inflation"], dropTerms: ["living"] },
  { pattern: /\belectric vehicles?\b/i, addTerms: ["ev"] },
  { pattern: /\b(ozempic|wegovy)\b/i, addTerms: ["glp-1", "glp"] },
  { pattern: /\bnarcan\b/i, addTerms: ["naloxone"] },
  { pattern: /\bnaloxone\b/i, addTerms: ["narcan"] },
  { pattern: /\bgun control\b/i, addTerms: ["gun", "firearm"], dropTerms: ["control"] },
  { pattern: /\bhousing affordability\b/i, addTerms: ["affordable", "afford", "housing"], dropTerms: ["affordability"] },
  { pattern: /\bcollege worth\b/i, addTerms: ["college", "degree"], dropTerms: ["worth"] },
  { pattern: /\bcrypto\b/i, addTerms: ["cryptocurrency"] },
  { pattern: /\bcryptocurrenc(?:y|ies)\b/i, addTerms: ["crypto"] },
  { pattern: /\b(?:loneliness|lonely)\b/i, addTerms: ["loneliness", "lonely"] },
  { pattern: /\b(?:ownership|owning)\b/i, addTerms: ["ownership", "owning", "own"] },
];

function expandDomainTerms(
  rawQuery: string,
  baseTerms: string[],
): { terms: string[]; expanded: boolean } {
  const result = new Set(baseTerms);
  let expanded = false;
  for (const rule of PHRASE_EXPANSIONS) {
    if (rule.pattern.test(rawQuery)) {
      expanded = true;
      for (const d of rule.dropTerms ?? []) {
        result.delete(d);
      }
      for (const t of rule.addTerms) {
        result.add(t);
      }
    }
  }
  return { terms: [...result], expanded };
}

export function tokenize(text: string): string[] {
  const lower = text.toLowerCase();
  // Capture hyphenated tokens (e.g. glp-1, covid-19) and alphanumeric words with strict boundaries
  const matches = lower.match(/[a-z0-9]+(?:[-'][a-z0-9]+)*/g);
  if (!matches) return [];

  const tokens: string[] = [];
  for (const m of matches) {
    const whole = normalizeToken(m);
    if (whole && !STOPWORDS.has(whole) && (whole.length >= 2 || /^\d$/.test(whole))) {
      tokens.push(whole);
    }
    if (m.includes("-")) {
      for (const part of m.split("-")) {
        const normPart = normalizeToken(part);
        if (
          normPart &&
          normPart !== whole &&
          !STOPWORDS.has(normPart) &&
          normPart.length >= 2
        ) {
          tokens.push(normPart);
        }
      }
    }
  }
  return tokens;
}

function buildTermFreq(tokens: string[]): Map<string, number> {
  const tf = new Map<string, number>();
  for (const t of tokens) {
    tf.set(t, (tf.get(t) ?? 0) + 1);
  }
  return tf;
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function hasPhraseBoundaryMatch(haystackLower: string, phraseLower: string): boolean {
  if (!phraseLower || phraseLower.length < 3) return false;
  const pattern = new RegExp(
    `(?:^|[^a-z0-9])${escapeRegExp(phraseLower)}(?:$|[^a-z0-9])`,
  );
  return pattern.test(haystackLower);
}

interface IndexedField {
  tf: Map<string, number>;
  length: number;
  lower: string;
}

interface IndexedFinding {
  finding: NormalizedFinding;
  fields: {
    title: IndexedField;
    question: IndexedField;
    dek: IndexedField;
    options: IndexedField;
    body: IndexedField;
  };
  allTerms: Set<string>;
  endDateMs: number;
}

export interface SearchFindingsInput {
  query: string;
  category?: CategorySlug;
  dateFrom?: string;
  dateTo?: string;
  pageKind?: PageKind;
  limit?: number;
}

export interface RankedFindingMatch {
  finding: NormalizedFinding;
  score: number;
}

export interface SearchFindingsOutput {
  matches: RankedFindingMatch[];
  totalMatches: number;
  recencyBoostApplied: boolean;
}

export interface FindingsIndex {
  search(input: SearchFindingsInput): SearchFindingsOutput;
}

const FIELD_WEIGHTS = {
  title: 3.5,
  question: 3.0,
  dek: 2.0,
  options: 1.8,
  body: 1.0,
} as const;

const BM25_K1 = 1.2;
const BM25_B = 0.75;

function makeField(text: string): IndexedField {
  const tokens = tokenize(text);
  return {
    tf: buildTermFreq(tokens),
    length: tokens.length,
    lower: text.toLowerCase(),
  };
}

export function createFindingsIndex(manifest: ParsedManifest): FindingsIndex {
  const docs: IndexedFinding[] = manifest.findings.map((finding) => {
    const questionText = finding.sourceQuestions
      .map((sq) => [sq.title, sq.context ?? ""].join(" "))
      .join(" ");
    const optionsText = finding.sourceQuestions
      .flatMap((sq) => sq.options.map((o) => o.label))
      .join(" ");
    const bodyText = [
      ...finding.summary,
      finding.reportTitle ?? "",
      ...finding.sections.flatMap((s) => [
        s.heading ?? "",
        ...(s.paragraphs ?? []),
      ]),
      ...finding.dataBlocks.map((b) => [b.title ?? "", b.note ?? ""].join(" ")),
    ].join(" ");

    const titleField = makeField(
      `${finding.title} ${finding.slug.replace(/-/g, " ")}`,
    );
    const questionField = makeField(questionText);
    const dekField = makeField(finding.dek);
    const optionsField = makeField(optionsText);
    const bodyField = makeField(bodyText);

    const allTerms = new Set<string>([
      ...titleField.tf.keys(),
      ...questionField.tf.keys(),
      ...dekField.tf.keys(),
      ...optionsField.tf.keys(),
      ...bodyField.tf.keys(),
    ]);

    // Also include field_date years so year-specific queries match accurately
    const startYear = finding.fieldDates.start.slice(0, 4);
    const endYear = finding.fieldDates.end.slice(0, 4);
    if (/^\d{4}$/.test(startYear)) allTerms.add(startYear);
    if (/^\d{4}$/.test(endYear)) allTerms.add(endYear);

    const parsedDate = Date.parse(finding.fieldDates.end);
    return {
      finding,
      fields: {
        title: titleField,
        question: questionField,
        dek: dekField,
        options: optionsField,
        body: bodyField,
      },
      allTerms,
      endDateMs: Number.isFinite(parsedDate) ? parsedDate : 0,
    };
  });

  const N = Math.max(1, docs.length);
  const df = new Map<string, number>();
  const avgLengths = {
    title: 0,
    question: 0,
    dek: 0,
    options: 0,
    body: 0,
  };

  let minDateMs = Infinity;
  let maxDateMs = -Infinity;

  for (const doc of docs) {
    for (const term of doc.allTerms) {
      df.set(term, (df.get(term) ?? 0) + 1);
    }
    avgLengths.title += doc.fields.title.length;
    avgLengths.question += doc.fields.question.length;
    avgLengths.dek += doc.fields.dek.length;
    avgLengths.options += doc.fields.options.length;
    avgLengths.body += doc.fields.body.length;
    if (doc.endDateMs > 0) {
      if (doc.endDateMs < minDateMs) minDateMs = doc.endDateMs;
      if (doc.endDateMs > maxDateMs) maxDateMs = doc.endDateMs;
    }
  }

  avgLengths.title = Math.max(1, avgLengths.title / N);
  avgLengths.question = Math.max(1, avgLengths.question / N);
  avgLengths.dek = Math.max(1, avgLengths.dek / N);
  avgLengths.options = Math.max(1, avgLengths.options / N);
  avgLengths.body = Math.max(1, avgLengths.body / N);

  const dateSpanMs = Math.max(1, maxDateMs - minDateMs);

  function idf(term: string): number {
    const docFreq = df.get(term) ?? 0;
    return Math.log(1 + (N - docFreq + 0.5) / (docFreq + 0.5));
  }

  function bm25Field(
    field: IndexedField,
    avgLen: number,
    term: string,
    termIdf: number,
  ): number {
    const tf = field.tf.get(term) ?? 0;
    if (tf === 0) return 0;
    const denom = tf + BM25_K1 * (1 - BM25_B + BM25_B * (field.length / avgLen));
    return termIdf * ((tf * (BM25_K1 + 1)) / denom);
  }

  function search(input: SearchFindingsInput): SearchFindingsOutput {
    const limit = Math.max(1, Math.min(10, input.limit ?? 5));
    const rawQuery = input.query.trim();
    const recencyBoostApplied = RECENCY_PATTERN.test(rawQuery);
    const rawQueryClean = rawQuery.replace(/\bover time\b/gi, " ");
    const allQueryTokens = [...new Set(tokenize(rawQueryClean))];

    // Separate substantive content terms from generic survey/recency meta terms
    const baseSubstantiveTerms = allQueryTokens.filter(
      (t) => !META_QUERY_TERMS.has(t),
    );
    const { terms: substantiveTerms, expanded: wasExpanded } = expandDomainTerms(
      rawQueryClean,
      baseSubstantiveTerms,
    );
    const scoringTerms =
      substantiveTerms.length > 0 ? substantiveTerms : allQueryTokens;
    const baseTermCount =
      baseSubstantiveTerms.length > 0
        ? baseSubstantiveTerms.length
        : allQueryTokens.length;

    const cleanPhrase = rawQuery
      .toLowerCase()
      .replace(/["'?!.,;:()]/g, " ")
      .replace(/\s+/g, " ")
      .trim();

    // Also build a substantive bigram/phrase from non-meta words for exact phrase bonus
    const substantivePhrase = substantiveTerms.join(" ");

    const explicitYears = [...new Set(rawQuery.match(/\b(?:19|20)\d{2}\b/g) ?? [])];
    const unseenTermCount = scoringTerms.filter(
      (t) => (df.get(t) ?? 0) === 0,
    ).length;

    // If a query specifies explicit years and none of them appear in the corpus at all, decline cleanly
    if (
      explicitYears.length > 0 &&
      explicitYears.every((yr) => (df.get(yr) ?? 0) === 0)
    ) {
      return {
        matches: [],
        totalMatches: 0,
        recencyBoostApplied,
      };
    }

    const candidates: RankedFindingMatch[] = [];

    for (const doc of docs) {
      if (input.category && doc.finding.categorySlug !== input.category) {
        continue;
      }
      if (input.pageKind && doc.finding.pageKind !== input.pageKind) {
        continue;
      }
      if (input.dateFrom && doc.finding.fieldDates.end < input.dateFrom) {
        continue;
      }
      if (input.dateTo && doc.finding.fieldDates.start > input.dateTo) {
        continue;
      }

      // If query is empty/meta-only with filters, sort by recency
      if (scoringTerms.length === 0) {
        const recencyNorm =
          doc.endDateMs > 0 ? (doc.endDateMs - minDateMs) / dateSpanMs : 0;
        candidates.push({
          finding: doc.finding,
          score: 1 + recencyNorm + (doc.finding.pageKind === "featured_topic" ? 0.1 : 0),
        });
        continue;
      }

      // Require explicit years mentioned in the query to match the document
      if (
        explicitYears.length > 0 &&
        !explicitYears.some((yr) => doc.allTerms.has(yr))
      ) {
        continue;
      }

      let matchedSubstantive = 0;
      let bm25Score = 0;
      let matchedIdfSum = 0;
      let totalIdfSum = 0;

      for (const term of scoringTerms) {
        const termIdf = idf(term);
        totalIdfSum += termIdf;

        if (!doc.allTerms.has(term)) continue;
        matchedSubstantive += 1;
        matchedIdfSum += termIdf;

        bm25Score +=
          FIELD_WEIGHTS.title *
            bm25Field(doc.fields.title, avgLengths.title, term, termIdf) +
          FIELD_WEIGHTS.question *
            bm25Field(doc.fields.question, avgLengths.question, term, termIdf) +
          FIELD_WEIGHTS.dek *
            bm25Field(doc.fields.dek, avgLengths.dek, term, termIdf) +
          FIELD_WEIGHTS.options *
            bm25Field(doc.fields.options, avgLengths.options, term, termIdf) +
          FIELD_WEIGHTS.body *
            bm25Field(doc.fields.body, avgLengths.body, term, termIdf);
      }

      if (matchedSubstantive === 0 || bm25Score <= 0) {
        continue;
      }

      // Coverage weighting: require meaningful overlap on multi-term queries
      const idfCoverage = totalIdfSum > 0 ? matchedIdfSum / totalIdfSum : 0;
      const minCoverage = unseenTermCount > 0 ? 0.55 : 0.34;
      if (!wasExpanded && baseTermCount >= 3 && idfCoverage < minCoverage) {
        continue;
      }
      // On unexpanded 2-term queries (e.g. "world cup", "egg prices", "remote work"), require both terms to match
      if (!wasExpanded && baseTermCount === 2 && matchedSubstantive < 2) {
        continue;
      }
      // On large corpora, if an unexpanded 2-term query uses two high-frequency generic words (e.g. "work from home"),
      // require the phrase or substantive bigram to appear rather than distant incidental co-occurrence
      const bothHighFreq =
        N >= 50 &&
        baseTermCount === 2 &&
        scoringTerms.every((t) => (df.get(t) ?? 0) / N >= 0.025);
      if (
        !wasExpanded &&
        bothHighFreq &&
        matchedSubstantive === 2 &&
        !hasPhraseBoundaryMatch(doc.fields.title.lower, cleanPhrase) &&
        !hasPhraseBoundaryMatch(doc.fields.question.lower, cleanPhrase) &&
        !hasPhraseBoundaryMatch(doc.fields.dek.lower, cleanPhrase) &&
        !hasPhraseBoundaryMatch(doc.fields.body.lower, cleanPhrase) &&
        !hasPhraseBoundaryMatch(doc.fields.title.lower, substantivePhrase) &&
        !hasPhraseBoundaryMatch(doc.fields.question.lower, substantivePhrase) &&
        !hasPhraseBoundaryMatch(doc.fields.dek.lower, substantivePhrase)
      ) {
        continue;
      }
      if (!wasExpanded && unseenTermCount > 0 && matchedSubstantive < 2 && baseTermCount >= 2) {
        continue;
      }

      let finalScore = bm25Score * (0.55 + 0.45 * idfCoverage);

      // Phrase bonus in title or verbatim question wording
      if (
        (cleanPhrase.includes(" ") &&
          (hasPhraseBoundaryMatch(doc.fields.title.lower, cleanPhrase) ||
            hasPhraseBoundaryMatch(doc.fields.question.lower, cleanPhrase))) ||
        (substantivePhrase.includes(" ") &&
          (hasPhraseBoundaryMatch(doc.fields.title.lower, substantivePhrase) ||
            hasPhraseBoundaryMatch(
              doc.fields.question.lower,
              substantivePhrase,
            )))
      ) {
        finalScore *= 1.35;
      }

      // Gentle boost for featured_topic synthesis pages when relevance is close
      if (doc.finding.pageKind === "featured_topic") {
        finalScore *= 1.08;
      }

      // Exponential recency decay when user asks for "latest" / "recent" / "2026"
      if (recencyBoostApplied && doc.endDateMs > 0 && maxDateMs > 0) {
        const ageMonths = Math.max(
          0,
          (maxDateMs - doc.endDateMs) / (1000 * 60 * 60 * 24 * 30.4375),
        );
        const decay = Math.exp(-ageMonths / 3.5);
        finalScore *= 0.25 + 2.25 * decay;
      }

      candidates.push({ finding: doc.finding, score: finalScore });
    }

    candidates.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return b.finding.fieldDates.end.localeCompare(a.finding.fieldDates.end);
    });

    return {
      matches: candidates.slice(0, limit),
      totalMatches: candidates.length,
      recencyBoostApplied,
    };
  }

  return { search };
}

export interface DocsSearchMatch {
  section: DocSection;
  score: number;
}

export interface DocsIndex {
  search(input: { query: string; limit?: number }): DocsSearchMatch[];
}

export function createDocsIndex(docs: ParsedSelfServeDocs): DocsIndex {
  const indexed = docs.sections.map((section) => {
    const titleField = makeField(`${section.pageTitle} ${section.heading}`);
    const bodyField = makeField(section.content);
    const allTerms = new Set<string>([
      ...titleField.tf.keys(),
      ...bodyField.tf.keys(),
    ]);
    return { section, titleField, bodyField, allTerms };
  });

  const N = Math.max(1, indexed.length);
  const df = new Map<string, number>();
  let avgTitleLen = 0;
  let avgBodyLen = 0;

  for (const item of indexed) {
    for (const t of item.allTerms) {
      df.set(t, (df.get(t) ?? 0) + 1);
    }
    avgTitleLen += item.titleField.length;
    avgBodyLen += item.bodyField.length;
  }
  avgTitleLen = Math.max(1, avgTitleLen / N);
  avgBodyLen = Math.max(1, avgBodyLen / N);

  function idf(term: string): number {
    const docFreq = df.get(term) ?? 0;
    return Math.log(1 + (N - docFreq + 0.5) / (docFreq + 0.5));
  }

  function bm25Field(
    field: IndexedField,
    avgLen: number,
    term: string,
    termIdf: number,
  ): number {
    const tf = field.tf.get(term) ?? 0;
    if (tf === 0) return 0;
    const denom = tf + BM25_K1 * (1 - BM25_B + BM25_B * (field.length / avgLen));
    return termIdf * ((tf * (BM25_K1 + 1)) / denom);
  }

  function search(input: { query: string; limit?: number }): DocsSearchMatch[] {
    const limit = Math.max(1, Math.min(10, input.limit ?? 5));
    const baseTerms = tokenize(input.query);
    const wantsSampleSizeBounds =
      /\b(?:minimum|min|maximum|max|limit|limits|range|how many)\b/i.test(
        input.query,
      ) &&
      /\b(?:sample|size|respondent|respondents|survey|study|order)\b/i.test(
        input.query,
      );
    const terms = [
      ...new Set(
        wantsSampleSizeBounds
          ? [...baseTerms, "100", "000", "respondent"]
          : baseTerms,
      ),
    ];
    if (terms.length === 0) return [];

    const results: DocsSearchMatch[] = [];
    for (const item of indexed) {
      let score = 0;
      let matched = 0;
      for (const t of terms) {
        if (!item.allTerms.has(t)) continue;
        matched += 1;
        const termIdf = idf(t);
        score +=
          3.0 * bm25Field(item.titleField, avgTitleLen, t, termIdf) +
          1.0 * bm25Field(item.bodyField, avgBodyLen, t, termIdf);
      }
      if (matched > 0 && score > 0) {
        results.push({ section: item.section, score });
      }
    }

    results.sort((a, b) => b.score - a.score);
    return results.slice(0, limit);
  }

  return { search };
}
