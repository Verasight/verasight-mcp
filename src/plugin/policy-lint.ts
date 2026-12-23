import fs from "node:fs";
import path from "node:path";
import { z } from "zod";

const HttpsUrlSchema = z
  .string()
  .url()
  .max(1024)
  .refine((u) => u.startsWith("https://"), "URL must use https://")
  .refine((u) => {
    try {
      const parsed = new URL(u);
      return parsed.username === "" && parsed.password === "";
    } catch {
      return false;
    }
  }, "URL must not contain credentials");

const SingleLineString = (max: number) =>
  z
    .string()
    .min(1)
    .max(max)
    .refine((s) => !/[\r\n]/.test(s), "Must fit on a single line");

const RelativeAssetPathSchema = z
  .string()
  .min(3)
  .refine((p) => p.startsWith("./"), "Asset path must start with ./")
  .refine((p) => !p.includes(".."), "Asset path must not contain ..")
  .refine(
    (p) => /\.(png|jpg|jpeg|webp|svg)$/i.test(p),
    "Asset path must end in .png, .jpg, .jpeg, .webp, or .svg",
  );

const HexColorSchema = z
  .string()
  .regex(/^#[0-9A-Fa-f]{6}$/, "Color must be a 6-digit hex value like #111318");

export const OPENAI_SUPPORTED_CATEGORIES = [
  "Productivity",
  "Creativity",
  "Developer Tools",
  "Business & Operations",
  "Data & Analytics",
  "Communication",
  "Education & Research",
  "Security",
  "Finance",
  "Healthcare",
  "Travel",
  "Entertainment",
  "Other",
] as const;

const PositiveTestCaseSchema = z.object({
  description: z.string().min(1).max(4000),
  prompt: z.string().min(5),
  tools_triggered: z.string().min(1),
  expected_behavior: z.string().min(10),
  file_attachment_urls: z.array(HttpsUrlSchema).optional(),
  expected_output_url: HttpsUrlSchema.optional(),
});

const NegativeTestCaseSchema = z.object({
  description: z.string().min(1).max(4000),
  prompt: z.string().min(5),
  tools_triggered: z.string().min(1).optional(),
  expected_behavior: z.string().min(10).optional(),
});

export const OpenAiInterfaceSchema = z.object({
  displayName: SingleLineString(30),
  shortDescription: SingleLineString(30),
  longDescription: z.string().min(1).max(4000),
  developerName: SingleLineString(80),
  category: z.enum(OPENAI_SUPPORTED_CATEGORIES),
  capabilities: z.array(SingleLineString(120)).max(20).optional(),
  websiteURL: HttpsUrlSchema,
  supportURL: HttpsUrlSchema,
  privacyPolicyURL: HttpsUrlSchema,
  termsOfServiceURL: HttpsUrlSchema,
  defaultPrompt: z
    .array(
      SingleLineString(128).refine(
        (p) => !/(^|\s)@\S+/.test(p),
        "Starter prompt must not contain @mentions",
      ),
    )
    .min(1)
    .max(3)
    .optional(),
  brandColor: HexColorSchema.optional(),
  brandColorDark: HexColorSchema.optional(),
  composerIcon: RelativeAssetPathSchema,
  composerIconDark: RelativeAssetPathSchema.optional(),
  logo: RelativeAssetPathSchema,
  logoDark: RelativeAssetPathSchema.optional(),
});

export const PluginManifestSchema = z
  .object({
    $schema: z.literal("https://agent-plugins.org/schemas/1.0.0/plugin.schema.json"),
    name: z
      .string()
      .min(1)
      .max(64)
      .regex(
        /^(?!.*(?:--|\.\.))[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/,
        "Plugin name must use lowercase ASCII letters, digits, and single hyphens",
      ),
    version: z
      .string()
      .min(1)
      .max(64)
      .regex(/^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/, "Must be semantic version"),
    description: z.string().min(1).max(1024),
    author: z
      .object({
        name: SingleLineString(120),
        email: z.string().email().max(320).optional(),
        url: HttpsUrlSchema.optional(),
      })
      .strict(),
    homepage: HttpsUrlSchema.optional(),
    repository: HttpsUrlSchema.optional(),
    license: z.string().min(1).max(64).optional(),
    keywords: z.array(z.string().min(1).max(64)).max(25).optional(),
    extensions: z.object({
      "com.openai": z.object({
        interface: OpenAiInterfaceSchema,
        onboardingSkill: z.string().min(1).optional(),
        review: z.object({
          test_cases: z.object({
            positive: z.array(PositiveTestCaseSchema).length(5),
            negative: z.array(NegativeTestCaseSchema).length(3),
          }),
          demo_recording_url: HttpsUrlSchema.optional(),
          commerce: z.boolean().optional(),
          commerce_description: z.string().min(1).max(1000).optional(),
        }),
        publication: z.object({
          countries: z.array(z.string().regex(/^[A-Z]{2}$/)).optional(),
          release_notes: z.string().min(10).max(4000),
        }),
      }),
    }),
  })
  .strict();

export type PluginManifest = z.infer<typeof PluginManifestSchema>;

export const McpServerEntrySchema = z
  .object({
    type: z.literal("streamable-http"),
    url: HttpsUrlSchema,
    extensions: z.object({
      "com.openai": z.object({
        auth: z.object({
          type: z.literal("none"),
        }),
      }),
    }),
  })
  .strict();

export const McpManifestSchema = z
  .object({
    $schema: z.literal("https://agent-plugins.org/schemas/1.0.0/mcp.schema.json"),
    mcpServers: z
      .record(z.string().min(1), McpServerEntrySchema)
      .refine(
        (servers) => Object.keys(servers).length === 1,
        "Public OpenAI plugin submission must declare exactly one MCP server",
      ),
  })
  .strict();

export type McpManifest = z.infer<typeof McpManifestSchema>;

export const ClaudeDirectorySchema = z.object({
  name: z.string().min(1).max(100),
  one_liner: z.string().min(1).max(200),
  description: z.string().min(1).max(2000),
  example_prompts: z.array(z.string().min(10)).min(3),
  links: z.object({
    website: HttpsUrlSchema,
    docs: HttpsUrlSchema,
    privacy_policy: HttpsUrlSchema,
    terms_of_service: HttpsUrlSchema,
    support: HttpsUrlSchema,
    support_email: z.string().email(),
  }),
});

export type ClaudeDirectoryMetadata = z.infer<typeof ClaudeDirectorySchema>;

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

export interface PolicyLintInput {
  pluginManifest: unknown;
  mcpManifest: unknown;
  claudeDirectory?: unknown;
  tools: ToolMetadataItem[];
  serverInstructions: string;
  pluginBaseDir?: string;
}

export interface PolicyLintResult {
  passed: boolean;
  errors: string[];
  warnings: string[];
  counts: {
    claudeName: number;
    claudeOneLiner: number;
    claudeDescription: number;
    openaiName: number;
    openaiSubtitle: number;
    openaiLongDescription: number;
    positiveTestCases: number;
    negativeTestCases: number;
    mcpServerCount: number;
    toolCount: number;
  };
}

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

function validatePackagedImage(
  pluginBaseDir: string,
  field: string,
  relPath: string,
  errors: string[],
): void {
  const fullPath = path.resolve(pluginBaseDir, relPath);
  const resolvedBase = path.resolve(pluginBaseDir);
  if (!fullPath.startsWith(resolvedBase + path.sep)) {
    errors.push(`${field} resolves outside plugin directory: ${relPath}`);
    return;
  }
  if (!fs.existsSync(fullPath)) {
    errors.push(`${field} references missing file: ${relPath}`);
    return;
  }
  const stat = fs.statSync(fullPath);
  if (!stat.isFile()) {
    errors.push(`${field} must reference a regular file: ${relPath}`);
    return;
  }
  if (stat.size > MAX_IMAGE_BYTES) {
    errors.push(`${field} exceeds 5 MiB image limit (${stat.size} bytes)`);
    return;
  }
  if (fullPath.toLowerCase().endsWith(".png")) {
    const buf = fs.readFileSync(fullPath);
    if (buf.length < 24 || !buf.subarray(0, 8).equals(PNG_SIGNATURE)) {
      errors.push(`${field} does not have a valid PNG header: ${relPath}`);
      return;
    }
    const width = buf.readUInt32BE(16);
    const height = buf.readUInt32BE(20);
    if (width !== height) {
      errors.push(`${field} PNG must be square (got ${width}x${height})`);
    }
    if (width < 48 || height < 48 || width > 4096 || height > 4096) {
      errors.push(`${field} PNG dimensions must be between 48x48 and 4096x4096 (got ${width}x${height})`);
    }
  }
}

export function lintPluginAndTools(input: PolicyLintInput): PolicyLintResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  const parsedPlugin = PluginManifestSchema.safeParse(input.pluginManifest);
  if (!parsedPlugin.success) {
    for (const issue of parsedPlugin.error.issues) {
      errors.push(`plugin.json.${issue.path.join(".")}: ${issue.message}`);
    }
  }

  const parsedMcp = McpManifestSchema.safeParse(input.mcpManifest);
  if (!parsedMcp.success) {
    for (const issue of parsedMcp.error.issues) {
      errors.push(`mcp.json.${issue.path.join(".")}: ${issue.message}`);
    }
  }

  let parsedClaude: ClaudeDirectoryMetadata | undefined;
  if (input.claudeDirectory !== undefined) {
    const res = ClaudeDirectorySchema.safeParse(input.claudeDirectory);
    if (!res.success) {
      for (const issue of res.error.issues) {
        errors.push(`claude-directory.json.${issue.path.join(".")}: ${issue.message}`);
      }
    } else {
      parsedClaude = res.data;
    }
  }

  const knownToolNames = new Set(input.tools.map((t) => t.name));

  // Check every MCP tool
  if (input.tools.length === 0) {
    errors.push("MCP server registered 0 tools");
  }
  for (const tool of input.tools) {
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

  const copyFields: Array<[string, string]> = [
    ["server_instructions", input.serverInstructions],
  ];

  if (parsedClaude) {
    copyFields.push(
      ["claude_directory.name", parsedClaude.name],
      ["claude_directory.one_liner", parsedClaude.one_liner],
      ["claude_directory.description", parsedClaude.description],
    );
  }

  if (parsedPlugin.success) {
    const m = parsedPlugin.data;
    const openai = m.extensions["com.openai"];
    const iface = openai.interface;

    copyFields.push(
      ["plugin.description", m.description],
      ["openai.interface.displayName", iface.displayName],
      ["openai.interface.shortDescription", iface.shortDescription],
      ["openai.interface.longDescription", iface.longDescription],
      ["openai.publication.release_notes", openai.publication.release_notes],
    );

    if (iface.defaultPrompt) {
      const seen = new Set<string>();
      for (const p of iface.defaultPrompt) {
        const normalized = p.trim().replace(/\s+/g, " ").toLowerCase();
        if (seen.has(normalized)) {
          errors.push(`openai.interface.defaultPrompt contains duplicate prompt: "${p}"`);
        }
        seen.add(normalized);
      }
    }

    if (!openai.review.demo_recording_url) {
      warnings.push(
        "extensions.com.openai.review.demo_recording_url is not set yet (required before final OpenAI directory submission).",
      );
    }

    // Verify every tool named in positive test cases is an actual registered tool
    for (const tc of openai.review.test_cases.positive) {
      const triggered = tc.tools_triggered
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      if (triggered.length === 0) {
        errors.push(`positive test case "${tc.description}" has empty tools_triggered`);
      }
      for (const toolName of triggered) {
        if (!knownToolNames.has(toolName)) {
          errors.push(
            `positive test case "${tc.description}" references unknown tool "${toolName}"`,
          );
        }
      }
    }

    // Verify packaged icon assets exist and meet OpenAI image rules
    if (input.pluginBaseDir) {
      const iconFields: Array<[string, string | undefined]> = [
        ["interface.composerIcon", iface.composerIcon],
        ["interface.composerIconDark", iface.composerIconDark],
        ["interface.logo", iface.logo],
        ["interface.logoDark", iface.logoDark],
      ];
      for (const [field, relPath] of iconFields) {
        if (relPath) {
          validatePackagedImage(input.pluginBaseDir, field, relPath, errors);
        }
      }
    }
  }

  for (const [field, value] of copyFields) {
    for (const rule of FORBIDDEN_LISTING_PATTERNS) {
      if (rule.pattern.test(value)) {
        errors.push(`${field} failed policy check (${rule.label})`);
      }
    }
  }

  const openaiExt = parsedPlugin.success
    ? parsedPlugin.data.extensions["com.openai"]
    : undefined;

  return {
    passed: errors.length === 0,
    errors,
    warnings,
    counts: {
      claudeName: parsedClaude?.name.length ?? 0,
      claudeOneLiner: parsedClaude?.one_liner.length ?? 0,
      claudeDescription: parsedClaude?.description.length ?? 0,
      openaiName: openaiExt?.interface.displayName.length ?? 0,
      openaiSubtitle: openaiExt?.interface.shortDescription.length ?? 0,
      openaiLongDescription: openaiExt?.interface.longDescription.length ?? 0,
      positiveTestCases: openaiExt?.review.test_cases.positive.length ?? 0,
      negativeTestCases: openaiExt?.review.test_cases.negative.length ?? 0,
      mcpServerCount: parsedMcp.success
        ? Object.keys(parsedMcp.data.mcpServers).length
        : 0,
      toolCount: input.tools.length,
    },
  };
}
