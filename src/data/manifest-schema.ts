import { z } from "zod";

export const CategorySlugSchema = z.enum([
  "ai",
  "culture",
  "health",
  "money",
  "politics",
  "sports",
]);

export type CategorySlug = z.infer<typeof CategorySlugSchema>;

export const PageKindSchema = z.enum(["featured_topic", "standalone_question"]);
export type PageKind = z.infer<typeof PageKindSchema>;

export const FieldDatesSchema = z.object({
  start: z.string(),
  end: z.string(),
});

export const MethodologySchema = z.object({
  field_dates: FieldDatesSchema,
  base_n: z.number().int().nonnegative(),
  margin_of_error: z.string(),
  module_name: z.string().nullable().optional(),
  population: z.string().nullable().optional(),
});

export const OptionSchema = z.object({
  label: z.string(),
  weighted_share: z.number(),
  unweighted_n: z.number().int().nonnegative().nullable().optional(),
});

export const SourceQuestionSchema = z.object({
  question_id: z.string(),
  source_wave_id: z.string(),
  source_question_id: z.string(),
  title: z.string(),
  context: z.string().nullable().optional(),
  canonical_url: z.string().url().nullable().optional(),
  source_status: z.string(),
  methodology: MethodologySchema,
  options: z.array(OptionSchema),
});

export const SourceLinkSchema = z.object({
  question_id: z.string(),
  source_wave_id: z.string(),
  source_question_id: z.string(),
  canonical_url: z.string().url().nullable().optional(),
  source_status: z.string(),
});

export const MediaCoverageSchema = z.object({
  id: z.string().optional(),
  publisher: z.string(),
  title: z.string(),
  url: z.string().url(),
  published_date: z.string().nullable().optional(),
  verified_on: z.string().nullable().optional(),
  kind: z.string().nullable().optional(),
  wave_id: z.string().nullable().optional(),
  question_ids: z.array(z.string()).optional(),
  routes: z.array(z.string()).optional(),
});

export const CrosstabCellSchema = z.object({
  subgroup: z.string(),
  label: z.string(),
  weighted_share: z.number(),
  unweighted_n: z.number().int().nonnegative().nullable().optional(),
});

export const PublishedCrosstabSchema = z.object({
  dimension: z.string(),
  title: z.string().nullable().optional(),
  context: z.string().nullable().optional(),
  metadata: z.string().nullable().optional(),
  question_ids: z.array(z.string()).optional(),
  source_url: z.string().url().nullable().optional(),
  cells: z.array(CrosstabCellSchema).optional(),
});

export const DataBlockSchema = z.object({
  id: z.string(),
  block_kind: z.string(),
  role: z.string(),
  visualization_type: z.string(),
  question_ids: z.array(z.string()),
  dimension: z.string().nullable().optional(),
  eyebrow: z.string().nullable().optional(),
  title: z.string().nullable().optional(),
  context: z.string().nullable().optional(),
  metadata: z.string().nullable().optional(),
  source_wave_id: z.string().nullable().optional(),
  report_title: z.string().nullable().optional(),
  note: z.string().nullable().optional(),
  source_url: z.string().url().nullable().optional(),
  source_status: z.string().nullable().optional(),
  source_label: z.string().nullable().optional(),
  source_questions: z.array(SourceQuestionSchema).optional(),
  cells: z.array(CrosstabCellSchema).optional(),
});

export const SectionSchema = z.object({
  id: z.string(),
  label: z.string().nullable().optional(),
  heading: z.string().nullable().optional(),
  paragraphs: z.array(z.string()).optional(),
  question_ids: z.array(z.string()).optional(),
  data_block_ids: z.array(z.string()).optional(),
});

export const PageTagsSchema = z.object({
  page_kind: PageKindSchema,
  template: z.string(),
  category: z.string(),
  category_label: z.string(),
  category_slug: CategorySlugSchema,
  url_slug: z.string(),
  response_mode: z.string().nullable().optional(),
  rendered_wave_id: z.string().nullable().optional(),
  source_wave_ids: z.array(z.string()),
  question_count: z.number().int().nonnegative(),
  evidence_count: z.number().int().nonnegative(),
});

export const RawPageSchema = z.object({
  page_kind: PageKindSchema,
  template: z.string(),
  slug: z.string(),
  route: z.string(),
  url: z.string().url(),
  markdown_url: z.string().url(),
  category: z.string(),
  category_label: z.string(),
  category_slug: CategorySlugSchema,
  title: z.string(),
  dek: z.string(),
  summary: z.array(z.string()),
  tags: PageTagsSchema,
  source_question_ids: z.array(z.string()),
  source_questions: z.array(SourceQuestionSchema).min(1),
  source_links: z.array(SourceLinkSchema),
  media_coverage: z.array(MediaCoverageSchema).optional().default([]),
  citation_source_question_id: z.string(),
  data_blocks: z.array(DataBlockSchema).optional().default([]),
  sections: z.array(SectionSchema).optional().default([]),
  // Optional v1.1 schema slot for approved demographic crosstabs
  crosstabs: z.array(PublishedCrosstabSchema).optional(),
});

export const CategorySchema = z.object({
  name: z.string(),
  label: z.string(),
  slug: CategorySlugSchema,
});

export const RawManifestSchema = z.object({
  schema_version: z.string(),
  site_url: z.string().url(),
  generated_at: z.string(),
  artifact_type: z.string(),
  source_wave_ids: z.array(z.string()),
  summary: z.object({
    category_count: z.number().int().nonnegative(),
    featured_topic_count: z.number().int().nonnegative(),
    standalone_question_count: z.number().int().nonnegative(),
    page_count: z.number().int().nonnegative(),
  }),
  categories: z.array(CategorySchema),
  pages: z.object({
    featured_topics: z.array(RawPageSchema),
    standalone_questions: z.array(RawPageSchema),
  }),
});

export type RawManifest = z.infer<typeof RawManifestSchema>;
export type RawPage = z.infer<typeof RawPageSchema>;
export type SourceQuestion = z.infer<typeof SourceQuestionSchema>;
export type PublishedCrosstab = z.infer<typeof PublishedCrosstabSchema>;
export type CategoryInfo = z.infer<typeof CategorySchema>;
