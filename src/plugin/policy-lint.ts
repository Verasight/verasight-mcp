import { z } from "zod";

const HttpsUrlSchema = z
  .string()
  .url()
  .refine((u) => u.startsWith("https://"), "URL must use https://");

export const PluginManifestSchema = z.object({
  schema_version: z.string().min(1),
  id: z.string().min(1),
  version: z.string().min(1),
  mcp_server: z.object({
    url: HttpsUrlSchema,
    staging_url: HttpsUrlSchema.optional(),
    transport: z.literal("streamable-http"),
    auth: z.object({
      type: z.literal("none"),
    }),
  }),
  skills: z
    .array(
      z.object({
        name: z.string().min(1),
        path: z.string().min(1),
      }),
    )
    .min(1),
  links: z.object({
    website: HttpsUrlSchema,
    docs: HttpsUrlSchema,
    privacy_policy: HttpsUrlSchema,
    terms_of_service: HttpsUrlSchema,
    support: HttpsUrlSchema,
    support_email: z.string().email(),
    icon_png_512: HttpsUrlSchema,
    icon_svg: HttpsUrlSchema,
  }),
  claude_directory: z.object({
    name: z.string().min(1).max(100),
    one_liner: z.string().min(1).max(200),
    description: z.string().min(1).max(2000),
    example_prompts: z.array(z.string().min(10)).min(3),
  }),
  openai_directory: z.object({
    name: z.string().min(1).max(30),
    subtitle: z.string().min(1).max(30),
    description: z.string().min(1).max(1000),
    positive_test_cases: z
      .array(
        z.object({
          id: z.string().min(1),
          prompt: z.string().min(5),
          expected_tools: z.array(z.string().min(1)).min(1),
          expected_behavior: z.string().min(10),
        }),
      )
      .length(5),
    negative_test_cases: z
      .array(
        z.object({
          id: z.string().min(1),
          prompt: z.string().min(5),
          expected_tools: z.array(z.string().min(1)).min(1),
          expected_behavior: z.string().min(10),
        }),
      )
      .length(3),
  }),
});

export type PluginManifest = z.infer<typeof PluginManifestSchema>;

const FORBIDDEN_LISTING_PATTERNS: ReadonlyArray<{
  label: string;
  pattern: RegExp;
}> = [
  { label: "pricing mention", pattern: /\b(pricing|price|free trial|discount|promo|\$\d+)\b/i },
  { label: "promotional superlative", pattern: /\b(#1|best-in-class|world's best|unmatched|revolutionary)\b/i },
  { label: "em dash", pattern: /—/ },
];

export interface ToolMetadataItem {
  name: string;
  title?: string;
  description?: string;
  annotations?: {
    readOnlyHint?: boolean;
    destructiveHint?: boolean;
    idempotentHint?: boolean;
    openWorldHint?: boolean;
  };
}

export interface PolicyLintResult {
  passed: boolean;
  errors: string[];
  counts: {
    claudeName: number;
    claudeOneLiner: number;
    claudeDescription: number;
    openaiName: number;
    openaiSubtitle: number;
    positiveTestCases: number;
    negativeTestCases: number;
    toolCount: number;
  };
}

export function lintPluginAndTools(
  rawManifest: unknown,
  tools: ToolMetadataItem[],
  serverInstructions: string,
): PolicyLintResult {
  const errors: string[] = [];

  const parsed = PluginManifestSchema.safeParse(rawManifest);
  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      errors.push(`manifest.${issue.path.join(".")}: ${issue.message}`);
    }
    return {
      passed: false,
      errors,
      counts: {
        claudeName: 0,
        claudeOneLiner: 0,
        claudeDescription: 0,
        openaiName: 0,
        openaiSubtitle: 0,
        positiveTestCases: 0,
        negativeTestCases: 0,
        toolCount: tools.length,
      },
    };
  }

  const m = parsed.data;
  const knownToolNames = new Set(tools.map((t) => t.name));

  // Check listing copy & server instructions against OpenAI/Anthropic policy rules
  const copyFields: Array<[string, string]> = [
    ["claude_directory.name", m.claude_directory.name],
    ["claude_directory.one_liner", m.claude_directory.one_liner],
    ["claude_directory.description", m.claude_directory.description],
    ["openai_directory.name", m.openai_directory.name],
    ["openai_directory.subtitle", m.openai_directory.subtitle],
    ["openai_directory.description", m.openai_directory.description],
    ["server_instructions", serverInstructions],
  ];

  for (const [field, value] of copyFields) {
    for (const rule of FORBIDDEN_LISTING_PATTERNS) {
      if (rule.pattern.test(value)) {
        errors.push(`${field} failed policy check (${rule.label})`);
      }
    }
  }

  // Check every MCP tool
  if (tools.length === 0) {
    errors.push("MCP server registered 0 tools");
  }
  for (const tool of tools) {
    if (tool.name.length > 64) {
      errors.push(`tool ${tool.name} exceeds 64-character name limit`);
    }
    if (!tool.title) {
      errors.push(`tool ${tool.name} is missing a human-readable title`);
    }
    if (!tool.description) {
      errors.push(`tool ${tool.name} is missing a description`);
    } else {
      for (const rule of FORBIDDEN_LISTING_PATTERNS) {
        if (rule.pattern.test(tool.description)) {
          errors.push(
            `tool ${tool.name} description failed policy check (${rule.label})`,
          );
        }
      }
    }
    if (
      tool.annotations?.readOnlyHint !== true ||
      tool.annotations?.destructiveHint !== false ||
      tool.annotations?.openWorldHint !== false
    ) {
      errors.push(
        `tool ${tool.name} must declare explicit readOnlyHint=true, destructiveHint=false, openWorldHint=false`,
      );
    }
  }

  // Verify every expected_tool in OpenAI test cases is an actual registered tool
  for (const tc of [
    ...m.openai_directory.positive_test_cases,
    ...m.openai_directory.negative_test_cases,
  ]) {
    for (const expectedTool of tc.expected_tools) {
      if (!knownToolNames.has(expectedTool)) {
        errors.push(
          `test case ${tc.id} references unknown tool "${expectedTool}"`,
        );
      }
    }
  }

  return {
    passed: errors.length === 0,
    errors,
    counts: {
      claudeName: m.claude_directory.name.length,
      claudeOneLiner: m.claude_directory.one_liner.length,
      claudeDescription: m.claude_directory.description.length,
      openaiName: m.openai_directory.name.length,
      openaiSubtitle: m.openai_directory.subtitle.length,
      positiveTestCases: m.openai_directory.positive_test_cases.length,
      negativeTestCases: m.openai_directory.negative_test_cases.length,
      toolCount: tools.length,
    },
  };
}
