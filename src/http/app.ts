import fs from "node:fs";
import path from "node:path";
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { SUPPORTED_PROTOCOL_VERSIONS } from "@modelcontextprotocol/sdk/types.js";
import { getSharedDataStore, type DataStore } from "../data/store.js";
import { createVerasightMcpServer } from "../tools/register.js";
import { createRateLimiter, type RateLimitConfig } from "./rate-limit.js";

const PUBLIC_DIR = path.resolve(process.cwd(), "public");

const STATIC_ASSETS: Record<string, { file: string; contentType: string }> = {
  "/": { file: "index.html", contentType: "text/html; charset=utf-8" },
  "/index.html": { file: "index.html", contentType: "text/html; charset=utf-8" },
  "/styles.css": { file: "styles.css", contentType: "text/css; charset=utf-8" },
  "/app.js": {
    file: "app.js",
    contentType: "application/javascript; charset=utf-8",
  },
  "/robots.txt": { file: "robots.txt", contentType: "text/plain; charset=utf-8" },
  "/og-image.png": { file: "og-image.png", contentType: "image/png" },
  "/icon-512.png": { file: "icon-512.png", contentType: "image/png" },
  "/favicon.svg": { file: "favicon.svg", contentType: "image/svg+xml" },
  "/verasight-wordmark.svg": {
    file: "verasight-wordmark.svg",
    contentType: "image/svg+xml",
  },
};

function servePublicAsset(pathname: string): Response | null {
  const asset = STATIC_ASSETS[pathname];
  if (!asset) return null;
  const fullPath = path.join(PUBLIC_DIR, asset.file);
  if (!fs.existsSync(fullPath)) return null;
  const body = fs.readFileSync(fullPath);
  return new Response(body, {
    status: 200,
    headers: {
      "Content-Type": asset.contentType,
      "X-Content-Type-Options": "nosniff",
    },
  });
}

const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
  "Access-Control-Allow-Headers":
    "Content-Type, Accept, MCP-Protocol-Version, Mcp-Session-Id, Last-Event-ID",
  "Access-Control-Expose-Headers": "MCP-Protocol-Version",
};

const DEFAULT_RATE_LIMIT: RateLimitConfig = {
  maxRequests: 120,
  windowMs: 60_000,
};

const MAX_MCP_BODY_BYTES = 64 * 1024;

function withCors(response: Response, noStore = false): Response {
  const headers = new Headers(response.headers);
  for (const [k, v] of Object.entries(CORS_HEADERS)) {
    headers.set(k, v);
  }
  headers.set("X-Content-Type-Options", "nosniff");
  if (noStore) {
    headers.set("Cache-Control", "no-store");
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

function getClientKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return request.headers.get("x-real-ip") ?? "anonymous";
}

function getClientLabel(request: Request): string | undefined {
  const ua = request.headers.get("user-agent")?.trim();
  if (!ua) return undefined;
  return ua.slice(0, 80);
}

function normalizeMcpRequest(request: Request): Request {
  const headers = new Headers(request.headers);

  // Forward-compat: tolerate newer 2026-* MCP-Protocol-Version headers by mapping to latest SDK-supported version
  const protocolVersion = headers.get("mcp-protocol-version");
  if (
    protocolVersion &&
    !SUPPORTED_PROTOCOL_VERSIONS.includes(protocolVersion) &&
    /^202[6-9]-\d{2}-\d{2}$/.test(protocolVersion)
  ) {
    headers.set("mcp-protocol-version", SUPPORTED_PROTOCOL_VERSIONS[0]!);
  }

  // Ensure Accept satisfies SDK's Streamable HTTP check when enableJsonResponse is true
  const accept = headers.get("accept") ?? "";
  if (
    !accept.includes("application/json") ||
    !accept.includes("text/event-stream")
  ) {
    headers.set("accept", "application/json, text/event-stream");
  }

  return new Request(request.url, {
    method: request.method,
    headers,
    body: request.body,
    // @ts-expect-error Node fetch requires duplex for streamed bodies when body is non-null
    duplex: request.body ? "half" : undefined,
  });
}

export interface HttpHandlerOptions {
  store?: DataStore;
  challengeToken?: string;
  rateLimit?: RateLimitConfig;
}

export async function handleHealthRequest(
  store: DataStore = getSharedDataStore(),
): Promise<Response> {
  try {
    const health = await store.getHealth();
    return withCors(
      new Response(JSON.stringify(health, null, 2), {
        status: 200,
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          "Cache-Control": "no-store",
        },
      }),
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to load data store";
    return withCors(
      new Response(JSON.stringify({ status: "error", error: message }), {
        status: 503,
        headers: { "Content-Type": "application/json; charset=utf-8" },
      }),
    );
  }
}

export function handleOpenAiChallengeRequest(
  tokenOverride?: string,
): Response {
  const token = (
    tokenOverride ??
    process.env.OPENAI_APPS_CHALLENGE_TOKEN ??
    ""
  ).trim();

  if (!token) {
    return new Response("Not configured", {
      status: 404,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  return new Response(token, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

export async function handleMcpRequest(
  request: Request,
  store: DataStore = getSharedDataStore(),
): Promise<Response> {
  if (request.method === "OPTIONS") {
    return withCors(new Response(null, { status: 204 }));
  }

  if (request.method === "GET") {
    return withCors(
      new Response(
        JSON.stringify({
          jsonrpc: "2.0",
          error: {
            code: -32000,
            message:
              "Method Not Allowed: stateless MCP server accepts POST /mcp requests.",
          },
          id: null,
        }),
        {
          status: 405,
          headers: {
            "Content-Type": "application/json; charset=utf-8",
            Allow: "POST, DELETE, OPTIONS",
          },
        },
      ),
    );
  }

  if (request.method === "DELETE") {
    return withCors(new Response(null, { status: 200 }));
  }

  if (request.method !== "POST") {
    return withCors(
      new Response("Method Not Allowed", {
        status: 405,
        headers: { Allow: "POST, DELETE, OPTIONS" },
      }),
    );
  }

  const declaredLength = Number(request.headers.get("content-length") ?? 0);
  if (Number.isFinite(declaredLength) && declaredLength > MAX_MCP_BODY_BYTES) {
    return withCors(
      new Response(
        JSON.stringify({
          jsonrpc: "2.0",
          error: { code: -32000, message: "Request body too large." },
          id: null,
        }),
        {
          status: 413,
          headers: { "Content-Type": "application/json; charset=utf-8" },
        },
      ),
      true,
    );
  }

  const server = createVerasightMcpServer(store, {
    clientName: getClientLabel(request),
  });
  const transport = new WebStandardStreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
    maxRequestBodySize: MAX_MCP_BODY_BYTES,
  });

  try {
    await server.connect(transport);
    const normalized = normalizeMcpRequest(request);
    const response = await transport.handleRequest(normalized);
    return withCors(response, true);
  } finally {
    await transport.close().catch(() => {});
    await server.close().catch(() => {});
  }
}

export function createHttpHandler(options: HttpHandlerOptions = {}) {
  const store = options.store ?? getSharedDataStore();
  const limiter = createRateLimiter(options.rateLimit ?? DEFAULT_RATE_LIMIT);

  return async function handleRequest(request: Request): Promise<Response> {
    const url = new URL(request.url);
    const pathname = url.pathname.replace(/\/+$/, "") || "/";

    if (request.method === "OPTIONS") {
      return withCors(new Response(null, { status: 204 }));
    }

    if (pathname === "/health" || pathname === "/api/health") {
      return handleHealthRequest(store);
    }

    if (
      pathname === "/.well-known/openai-apps-challenge" ||
      pathname === "/api/openai-challenge"
    ) {
      return handleOpenAiChallengeRequest(options.challengeToken);
    }

    if (pathname === "/mcp" || pathname === "/api/mcp") {
      const rate = limiter.check(getClientKey(request));
      if (!rate.allowed) {
        return withCors(
          new Response(
            JSON.stringify({
              jsonrpc: "2.0",
              error: {
                code: -32029,
                message: "Rate limit exceeded. Retry shortly.",
              },
              id: null,
            }),
            {
              status: 429,
              headers: {
                "Content-Type": "application/json; charset=utf-8",
                "Retry-After": String(rate.retryAfterSeconds),
              },
            },
          ),
        );
      }
      return handleMcpRequest(request, store);
    }

    if (pathname === "/") {
      const accept = request.headers.get("accept") ?? "";
      const wantsJsonOnly =
        accept.includes("application/json") && !accept.includes("text/html");
      if (!wantsJsonOnly && (request.method === "GET" || request.method === "HEAD")) {
        const htmlRes = servePublicAsset("/");
        if (htmlRes) {
          return withCors(
            request.method === "HEAD"
              ? new Response(null, { status: 200, headers: htmlRes.headers })
              : htmlRes,
          );
        }
      }
      return withCors(
        new Response(
          JSON.stringify({
            name: "Verasight Data Library MCP Server",
            endpoints: {
              mcp: "/mcp",
              health: "/health",
            },
            data_source: "https://data.verasight.io",
            docs: "https://mcp.data.verasight.io",
          }),
          {
            status: 200,
            headers: { "Content-Type": "application/json; charset=utf-8" },
          },
        ),
      );
    }

    if (request.method === "GET" || request.method === "HEAD") {
      const staticRes = servePublicAsset(pathname);
      if (staticRes) {
        return withCors(
          request.method === "HEAD"
            ? new Response(null, { status: 200, headers: staticRes.headers })
            : staticRes,
        );
      }
    }

    return withCors(new Response("Not Found", { status: 404 }));
  };
}
