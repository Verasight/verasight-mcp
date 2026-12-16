import {
  parseSelfServeDocs,
  type ParsedSelfServeDocs,
} from "./docs-loader.js";
import { parseManifest, type ParsedManifest } from "./manifest-loader.js";
import {
  createDocsIndex,
  createFindingsIndex,
  type DocsIndex,
  type FindingsIndex,
} from "../search/ranker.js";

export const DEFAULT_MANIFEST_URL =
  "https://data.verasight.io/structured-output.json";
export const DEFAULT_DOCS_URL = "https://www.verasight.io/docs/llms-full.txt";
export const DEFAULT_CACHE_TTL_MS = 15 * 60 * 1000;

export interface DataSnapshot {
  manifest: ParsedManifest;
  docs: ParsedSelfServeDocs;
  findingsIndex: FindingsIndex;
  docsIndex: DocsIndex;
  loadedAt: number;
}

export interface HealthReport {
  status: "ok";
  generated_at: string;
  page_count: number;
  featured_topic_count: number;
  standalone_question_count: number;
  wave_count: number;
  docs_page_count: number;
  cache_age_seconds: number;
}

export interface DataStore {
  getSnapshot(): Promise<DataSnapshot>;
  getHealth(): Promise<HealthReport>;
}

export interface DataStoreOptions {
  manifestUrl?: string;
  docsUrl?: string;
  ttlMs?: number;
  fetcher?: typeof fetch;
  now?: () => number;
}

async function fetchJson(
  url: string,
  fetcher: typeof fetch,
): Promise<unknown> {
  const response = await fetcher(url, {
    headers: { Accept: "application/json" },
  });
  if (!response.ok) {
    throw new Error(
      `Failed to fetch manifest from ${url}: HTTP ${response.status}`,
    );
  }
  return response.json();
}

async function fetchText(
  url: string,
  fetcher: typeof fetch,
): Promise<string> {
  const response = await fetcher(url, {
    headers: { Accept: "text/plain, text/markdown;q=0.9, */*;q=0.8" },
  });
  if (!response.ok) {
    throw new Error(
      `Failed to fetch docs from ${url}: HTTP ${response.status}`,
    );
  }
  return response.text();
}

export function createDataStore(options: DataStoreOptions = {}): DataStore {
  const manifestUrl =
    options.manifestUrl ??
    process.env.VERASIGHT_MANIFEST_URL ??
    DEFAULT_MANIFEST_URL;
  const docsUrl =
    options.docsUrl ?? process.env.VERASIGHT_DOCS_URL ?? DEFAULT_DOCS_URL;

  const envTtlSeconds = Number(process.env.VERASIGHT_CACHE_TTL_SECONDS);
  const ttlMs =
    options.ttlMs ??
    (Number.isFinite(envTtlSeconds) && envTtlSeconds > 0
      ? envTtlSeconds * 1000
      : DEFAULT_CACHE_TTL_MS);

  const fetcher = options.fetcher ?? globalThis.fetch;
  const now = options.now ?? (() => Date.now());

  let cached: DataSnapshot | null = null;
  let inflight: Promise<DataSnapshot> | null = null;

  async function loadFresh(): Promise<DataSnapshot> {
    const [rawManifest, rawDocs] = await Promise.all([
      fetchJson(manifestUrl, fetcher),
      fetchText(docsUrl, fetcher),
    ]);

    const manifest = parseManifest(rawManifest);
    const docs = parseSelfServeDocs(rawDocs);
    const snapshot: DataSnapshot = {
      manifest,
      docs,
      findingsIndex: createFindingsIndex(manifest),
      docsIndex: createDocsIndex(docs),
      loadedAt: now(),
    };
    cached = snapshot;
    return snapshot;
  }

  async function getSnapshot(): Promise<DataSnapshot> {
    const currentNow = now();
    if (cached && currentNow - cached.loadedAt < ttlMs) {
      return cached;
    }

    if (!inflight) {
      inflight = loadFresh()
        .catch((err) => {
          if (cached) {
            return cached;
          }
          throw err;
        })
        .finally(() => {
          inflight = null;
        });
    }

    return inflight;
  }

  async function getHealth(): Promise<HealthReport> {
    const snapshot = await getSnapshot();
    const ageMs = Math.max(0, now() - snapshot.loadedAt);
    return {
      status: "ok",
      generated_at: snapshot.manifest.generatedAt,
      page_count: snapshot.manifest.pageCount,
      featured_topic_count: snapshot.manifest.featuredTopicCount,
      standalone_question_count: snapshot.manifest.standaloneQuestionCount,
      wave_count: snapshot.manifest.waveCount,
      docs_page_count: snapshot.docs.pages.length,
      cache_age_seconds: Math.round(ageMs / 1000),
    };
  }

  return {
    getSnapshot,
    getHealth,
  };
}

let sharedStore: DataStore | null = null;

export function getSharedDataStore(): DataStore {
  if (!sharedStore) {
    sharedStore = createDataStore();
  }
  return sharedStore;
}
