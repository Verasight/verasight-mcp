import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { CategorySlugSchema, PageKindSchema } from "../data/manifest-schema.js";
import type { DataStore } from "../data/store.js";
import { logToolCall } from "../observability/logger.js";
import {
  handleGetFinding,
  handleListTopicsAndWaves,
  handleSearchFindings,
  handleSearchSelfServeDocs,
} from "./handlers.js";

export const SERVER_NAME = "verasight-data-library";
export const SERVER_TITLE = "Verasight Data Library";
export const SERVER_VERSION = "0.1.0";

export const SERVER_INSTRUCTIONS = [
  "You are connected to Verasight's public, read-only Data Library (data.verasight.io) and Self-Serve documentation (verasight.io/docs).",
  "Follow these citation and accuracy rules on every answer:",
  "1. Call search_findings first to locate published pages, then call get_finding on the relevant slug before quoting exact percentages or question wording. get_finding returns the complete verified data from the canonical data.verasight.io page; do not run a follow-up web search to re-verify pages already returned by get_finding.",
  "2. Quote survey question wording verbatim from full_question_prompt (which includes any required lead-in context shown to respondents alongside question_wording).",
  "3. Always state the exact weighted share, screened population (for example, U.S. adults vs. weekly Instagram users or non-crypto owners), field dates, sample size (n), and margin of error (+/- X%).",
  "4. Always include the canonical data.verasight.io URL (from url) in every finding answer, even when the user did not explicitly ask for a link, and include source_report_url when present.",
  "5. Decline clearly when the Data Library has no published data on a topic, date range, forecast, outside pollster, or unpublished demographic subgroup. Never extrapolate, interpolate, or invent subgroup crosstabs that are not returned in the tool output.",
  "6. For questions about Verasight methodology, sample types, weighting, data files, or Self-Serve study documentation, use search_self_serve_docs and always include the canonical verasight.io/docs URL in your answer.",
].join("\n");

const READ_ONLY_ANNOTATIONS = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: false,
} as const;

export function createVerasightMcpServer(
  store: DataStore,
  options?: { clientName?: string },
): McpServer {
  const server = new McpServer(
    {
      name: SERVER_NAME,
      title: SERVER_TITLE,
      version: SERVER_VERSION,
      description:
        "Public, read-only access to published Verasight U.S. survey findings (data.verasight.io) and Self-Serve documentation (verasight.io/docs).",
      websiteUrl: "https://data.verasight.io",
      icons: [
        {
          src: "https://data.verasight.io/icon-192.png",
          mimeType: "image/png",
          sizes: ["192x192"],
        },
        {
          src: "https://data.verasight.io/icon-512.png",
          mimeType: "image/png",
          sizes: ["512x512"],
        },
        {
          src: "https://data.verasight.io/favicon.svg",
          mimeType: "image/svg+xml",
          sizes: ["any"],
        },
      ],
    },
    {
      instructions: SERVER_INSTRUCTIONS,
    },
  );

  async function runLogged<T>(
    toolName: string,
    isEmpty: (result: T) => boolean,
    fn: () => Promise<T>,
  ) {
    const startedAt = Date.now();
    try {
      const result = await fn();
      logToolCall({
        event: "mcp_tool_call",
        tool: toolName,
        status: "ok",
        latency_ms: Date.now() - startedAt,
        empty_result: isEmpty(result),
        client: options?.clientName,
      });
      return {
        content: [
          {
            type: "text" as const,
            text: JSON.stringify(result, null, 2),
          },
        ],
      };
    } catch (err) {
      logToolCall({
        event: "mcp_tool_call",
        tool: toolName,
        status: "error",
        latency_ms: Date.now() - startedAt,
        empty_result: true,
        client: options?.clientName,
      });
      const message =
        err instanceof Error ? err.message : "Unexpected server error";
      return {
        isError: true,
        content: [
          {
            type: "text" as const,
            text: JSON.stringify({ error: message }),
          },
        ],
      };
    }
  }

  server.registerTool(
    "search_findings",
    {
      title: "Search Survey Findings",
      description:
        "Search published Verasight survey findings across featured topics and standalone questions. Returns ranked matches with slug, field dates, screened population, base n, margin of error, topline preview, and canonical data.verasight.io URL. Follow up with get_finding for verbatim question wording and full weighted shares.",
      inputSchema: {
        query: z
          .string()
          .min(1)
          .max(300)
          .describe(
            "Keywords or topic to search (for example, 'AI chatbots elections', 'Narcan overdose', 'latest social media regret').",
          ),
        category: CategorySlugSchema.optional().describe(
          "Optional category filter: ai, culture, health, money, politics, or sports.",
        ),
        date_from: z
          .string()
          .regex(/^\d{4}-\d{2}-\d{2}$/)
          .optional()
          .describe("Optional earliest field date (YYYY-MM-DD)."),
        date_to: z
          .string()
          .regex(/^\d{4}-\d{2}-\d{2}$/)
          .optional()
          .describe("Optional latest field date (YYYY-MM-DD)."),
        page_kind: PageKindSchema.optional().describe(
          "Optional page type filter: featured_topic or standalone_question.",
        ),
        limit: z
          .number()
          .int()
          .min(1)
          .max(10)
          .optional()
          .describe("Maximum number of results to return (default 5, max 10)."),
      },
      annotations: READ_ONLY_ANNOTATIONS,
    },
    async (args) =>
      runLogged(
        "search_findings",
        (r) => r.matches.length === 0,
        async () => {
          const snapshot = await store.getSnapshot();
          return handleSearchFindings(snapshot, args);
        },
      ),
  );

  server.registerTool(
    "get_finding",
    {
      title: "Get Finding Details",
      description:
        "Retrieve full verified survey details for a published Verasight Data Library page by slug, source question_id, or canonical data.verasight.io URL. Returns verbatim full_question_prompt (lead-in context plus question_wording), exact weighted shares, unweighted counts, screened population, field dates, base n, margin of error, source report link, published crosstabs when available, and a ready-to-use citation. Always include the returned canonical data.verasight.io URL in your answer.",
      inputSchema: {
        slug: z
          .string()
          .min(1)
          .max(300)
          .describe(
            "Published page slug, source question_id (for example, '2026-257_q5_2'), or canonical data.verasight.io URL.",
          ),
      },
      annotations: READ_ONLY_ANNOTATIONS,
    },
    async (args) =>
      runLogged(
        "get_finding",
        (r) => !r.found,
        async () => {
          const snapshot = await store.getSnapshot();
          return handleGetFinding(snapshot, args);
        },
      ),
  );

  server.registerTool(
    "list_topics_and_waves",
    {
      title: "List Topics and Survey Waves",
      description:
        "List available Verasight Data Library categories, recent survey waves with field dates and page counts, and recent featured topic pages. Use this to see what recent surveys Verasight has published.",
      inputSchema: {
        category: CategorySlugSchema.optional().describe(
          "Optional category slug to narrow recent waves and featured topics.",
        ),
        limit: z
          .number()
          .int()
          .min(1)
          .max(30)
          .optional()
          .describe(
            "Maximum number of recent waves and featured topics to return (default 10, max 30).",
          ),
      },
      annotations: READ_ONLY_ANNOTATIONS,
    },
    async (args) =>
      runLogged(
        "list_topics_and_waves",
        (r) => r.recent_waves.length === 0,
        async () => {
          const snapshot = await store.getSnapshot();
          return handleListTopicsAndWaves(snapshot, args);
        },
      ),
  );

  server.registerTool(
    "search_self_serve_docs",
    {
      title: "Search Self-Serve Documentation",
      description:
        "Search Verasight Self-Serve documentation (verasight.io/docs) for methodology, sample types, sample size limits, respondent verification, survey weighting, data file format, and study setup instructions. Returns factual excerpts and canonical documentation URLs. Always include the returned verasight.io/docs URL in your answer.",
      inputSchema: {
        query: z
          .string()
          .min(1)
          .max(300)
          .describe(
            "Documentation query (for example, 'survey weights CPS', 'sample types general population', 'redirect links Qualtrics').",
          ),
        limit: z
          .number()
          .int()
          .min(1)
          .max(10)
          .optional()
          .describe("Maximum number of documentation sections to return (default 5, max 10)."),
      },
      annotations: READ_ONLY_ANNOTATIONS,
    },
    async (args) =>
      runLogged(
        "search_self_serve_docs",
        (r) => r.matches.length === 0,
        async () => {
          const snapshot = await store.getSnapshot();
          return handleSearchSelfServeDocs(snapshot, args);
        },
      ),
  );

  return server;
}
