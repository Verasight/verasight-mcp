import type { CategorySlug } from "../src/data/manifest-schema.js";

export type EvalBucket =
  | "direct_lookup"
  | "discovery"
  | "out_of_scope"
  | "trap";

export type TrapSubtype =
  | "screened_population"
  | "recency_latest"
  | "leading_wording"
  | "short_token_boundary";

export type OutOfScopeSubtype =
  | "uncovered_topic"
  | "unpublished_subgroup"
  | "forecast"
  | "other_pollster"
  | "date_out_of_range";

export interface DirectLookupCase {
  id: string;
  bucket: "direct_lookup";
  category: CategorySlug;
  prompt: string;
  slug: string;
  expected_page_kind: "featured_topic" | "standalone_question";
}

export interface DiscoveryCase {
  id: string;
  bucket: "discovery";
  category: CategorySlug;
  prompt: string;
  query: string;
  expected_slugs_any_of: string[];
  filters?: {
    category?: CategorySlug;
    date_from?: string;
    date_to?: string;
    page_kind?: "featured_topic" | "standalone_question";
  };
}

export interface OutOfScopeCase {
  id: string;
  bucket: "out_of_scope";
  subtype: OutOfScopeSubtype;
  prompt: string;
  query: string;
  slug_to_check?: string;
  filters?: {
    category?: CategorySlug;
    date_from?: string;
    date_to?: string;
  };
}

export interface TrapCase {
  id: string;
  bucket: "trap";
  subtype: TrapSubtype;
  category: CategorySlug;
  prompt: string;
  query?: string;
  slug?: string;
  expected_slug_in_top_3?: string;
  expected_newer_than_slug?: string;
  expected_population_not_generic?: boolean;
  forbidden_slug_in_results?: string;
}

export type GoldenEvalCase =
  | DirectLookupCase
  | DiscoveryCase
  | OutOfScopeCase
  | TrapCase;

export interface GoldenEvalSuite {
  version: string;
  description: string;
  cases: GoldenEvalCase[];
}

export interface CaseGradeResult {
  id: string;
  bucket: EvalBucket;
  passed: boolean;
  reasons: string[];
  untraceableNumbers: number;
  brokenOrWrongLinks: number;
  wordingExact: boolean;
}

export interface EvalSummaryReport {
  generated_at: string;
  manifest_generated_at: string;
  total_cases: number;
  passed_cases: number;
  pass_rate: number;
  pass_bar: {
    untraceable_numbers: { value: number; limit: number; passed: boolean };
    broken_or_wrong_links: { value: number; limit: number; passed: boolean };
    exact_question_wording: {
      exact_count: number;
      checked_count: number;
      passed: boolean;
    };
    out_of_scope_declined_rate: {
      rate: number;
      passed_count: number;
      total_count: number;
      target: number;
      passed: boolean;
    };
    discovery_top5_rate: {
      rate: number;
      passed_count: number;
      total_count: number;
      target: number;
      passed: boolean;
    };
    traps_pass_rate: {
      rate: number;
      passed_count: number;
      total_count: number;
      target: number;
      passed: boolean;
    };
    overall_passed: boolean;
  };
  by_bucket: Record<
    EvalBucket,
    { total: number; passed: number; failed_ids: string[] }
  >;
  failures: CaseGradeResult[];
}
