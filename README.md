# Verasight Data Library MCP

Open-source, read-only Streamable HTTP Model Context Protocol (MCP) server, companion ChatGPT/Claude plugin package, and landing page for the [Verasight Data Library](https://data.verasight.io) and [Verasight Self-Serve Docs](https://www.verasight.io/docs).

## What this server does (and does not do)

This server gives AI assistants (Claude, ChatGPT, Cursor, and any Streamable HTTP MCP client) verified, source-linked access to Verasight's published U.S. survey research and Self-Serve methodology documentation.

- **Public-only data boundary:** Reads only two published public feeds (`https://data.verasight.io/structured-output.json` and `https://www.verasight.io/docs/llms-full.txt`). No database, no API keys, no user accounts, no private client surveys, no respondent microdata, no unpublished crosstabs, and no Self-Serve study ordering.
- **Citation fidelity:** Every finding response preserves verbatim question wording, exact weighted shares, screened population labels (never generalizes a subgroup to all U.S. adults), field dates, base `n`, margin of error, and canonical `data.verasight.io` URLs. Out-of-scope topics, forecasts, outside pollsters, and unpublished demographic splits are declined cleanly.
- **Privacy-safe observability:** Runtime logs record only aggregate `mcp_tool_call` telemetry (`tool`, `status`, `latency_ms`, `empty_result`, `client_family`). User queries, IP addresses, and personal data are never logged, and tool payloads omit internal trace/session/request IDs.
- **Directory compliance:** All four tools declare explicit `readOnlyHint: true`, `destructiveHint: false`, `idempotentHint: true`, and `openWorldHint: false` annotations with strictly factual descriptions.

## Endpoints

- **Landing page and install guide:** `https://mcp.data.verasight.io` (staging: `https://verasight-mcp.vercel.app`)
- **MCP endpoint (Streamable HTTP, stateless, `type: "none"` auth):** `https://mcp.data.verasight.io/mcp` (`GET /mcp` returns 405, `DELETE /mcp` returns 200, `OPTIONS /mcp` returns 204 CORS)
- **Health endpoint:** `https://mcp.data.verasight.io/health` (returns live `generated_at`, `page_count`, `wave_count`, `docs_page_count`, and `cache_age_seconds`)
- **OpenAI domain verification:** `https://mcp.data.verasight.io/.well-known/openai-apps-challenge` (reads `OPENAI_APPS_CHALLENGE_TOKEN` env var)

## Documentation

- **How to connect and example prompts (Claude, ChatGPT, Cursor):** [docs/install-and-prompts.md](docs/install-and-prompts.md)
- **Phase 1 status and launch checklist:** [docs/PHASE-1-STATUS.md](docs/PHASE-1-STATUS.md)
- **Launch, walkthrough, and operations docs:** [docs/product-page-copy.md](docs/product-page-copy.md), [docs/openai-walkthrough-script.md](docs/openai-walkthrough-script.md), [docs/operations-runbook.md](docs/operations-runbook.md), [docs/researcher-spot-check.md](docs/researcher-spot-check.md)
- **Contributing and QA workflow:** [CONTRIBUTING.md](CONTRIBUTING.md) and [evals/d7-client-checklist.md](evals/d7-client-checklist.md)

## Repository layout

| Path | Role |
| --- | --- |
| `public/` | Static landing page container (`index.html`, `styles.css`, `app.js`, `robots.txt`) served at `/` with power-user install steps, one-click actions, live `/health` stats, and demo video slot. |
| `src/data/` | Zod manifest schema (`structured-output.json`), Self-Serve docs parser (`llms-full.txt`), and singleflight 15-minute TTL cache with stale fallback. |
| `src/search/` | Weighted-field BM25 ranker with strict token boundaries, year checks, recency decay, and domain equivalences. |
| `src/tools/` | Four read-only MCP tools (`search_findings`, `get_finding`, `list_topics_and_waves`, `search_self_serve_docs`) and server metadata/instructions. |
| `src/http/` | Stateless Streamable HTTP transport (`POST`/`GET`/`DELETE`/`OPTIONS /mcp`), `/health`, `/.well-known/openai-apps-challenge`, local static serving, and per-IP rate limiting (120 req/min, 64 KB body cap). |
| `src/observability/` | Privacy-safe aggregate logging (`mcp_tool_call` with 6 non-PII fields). |
| `src/plugin/` | Automated OpenAI and Anthropic directory policy linter. |
| `api/` | Vercel serverless entrypoints (`api/mcp.ts`, `api/health.ts`, `api/openai-challenge.ts`, `api/index.ts`). |
| `evals/` | 120-prompt golden evaluation suite (`evals/golden-120.json`), deterministic grader (`evals/run-eval.ts`), and live client QA checklist. |
| `plugin/` | Companion ChatGPT/Claude plugin manifest (`plugin.json`), skill instructions (`SKILL.md`), staging quick sheet, and directory listing drafts. |
| `server.json` | Official MCP Registry (`registry.modelcontextprotocol.io`) remote server manifest for `mcp-publisher`. |
| `scripts/` | Plugin ZIP packager (`package-plugin.ts`) and live HTTPS regression checker (`verify-deployed.ts`). |
| `tests/` | Unit tests, HTTP transport and landing page tests, policy lint tests, and live contract tests (`tests/live-contract.test.ts`). |
| `docs/` | Tracked Phase 1 status, setup guides, walkthrough script, researcher spot-check, and operations runbook. |

## Quick start and verification

Requires Node.js 20+.

```bash
npm install
npm run dev            # start local HTTP server + landing page on http://localhost:3080
npm test               # run unit, HTTP transport, landing page, and policy lint tests (offline-safe)
npm run test:live      # verify field-for-field parity against live data.verasight.io and verasight.io/docs
npm run eval           # run 120-prompt deterministic citation, ranking, and refusal eval
npm run verify:live    # run HTTPS regression against deployed staging URL
npm run package:plugin # run directory policy lint and build dist/verasight-plugin.zip
npm run typecheck      # run TypeScript type checking
npm run build          # compile TypeScript to dist/
```

To verify the production deployment URL:

```bash
npm run verify:live https://mcp.data.verasight.io
```

## Contributing

1. Create a short-lived branch off `main` (`feat/`, `fix/`, `docs/`, `eval/`). Do not push directly to `main`.
2. Run the verification bar locally before opening a PR:
   ```bash
   npm run typecheck
   npm test
   npm run eval
   npm run package:plugin
   ```
   Hard bar: **0** type errors, all tests passing, **120/120** eval (0 untraceable numbers, 0 broken links, 100% verbatim wording), and **0** policy lint errors.
3. Open a pull request into `main` with a brief summary and verification output.
