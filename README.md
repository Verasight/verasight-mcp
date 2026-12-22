# Verasight MCP

Public, read-only Streamable HTTP Model Context Protocol (MCP) server and companion ChatGPT/Claude plugin package for the [Verasight Data Library](https://data.verasight.io) and [Verasight Self-Serve Docs](https://www.verasight.io/docs).

## Goal and current status

Phase 1 delivers a stateless, no-auth (`type: "none"`) remote MCP server that lets AI assistants search and cite Verasight's published U.S. survey research and Self-Serve documentation with verbatim wording, exact weighted shares, screened populations, and canonical links, ready for listing in the **Claude Connector Directory** and **OpenAI Plugin Directory**.

- **Staging MCP endpoint:** `https://verasight-mcp.vercel.app/mcp`
- **Health endpoint:** `https://verasight-mcp.vercel.app/health`
- **How to connect and example prompts (Claude, ChatGPT, Cursor):** [docs/install-and-prompts.md](docs/install-and-prompts.md) (staging setup sheet: [plugin/connector-setup.md](plugin/connector-setup.md))
- **Phase 1 plan and checklist (done vs. remaining):** [docs/PHASE-1-STATUS.md](docs/PHASE-1-STATUS.md)
- **Launch, review, and operations docs:** [docs/product-page-copy.md](docs/product-page-copy.md), [docs/openai-walkthrough-script.md](docs/openai-walkthrough-script.md), [docs/operations-runbook.md](docs/operations-runbook.md), [docs/researcher-spot-check.md](docs/researcher-spot-check.md)
- **Collaborator onboarding and submission workflow:** [CONTRIBUTING.md](CONTRIBUTING.md)
- **Live client QA checklist:** [evals/d7-client-checklist.md](evals/d7-client-checklist.md)

## Repository layout

| Path | Role |
| --- | --- |
| `src/data/` | Zod manifest schema (`structured-output.json`), Self-Serve docs parser (`llms-full.txt`), and singleflight TTL cache. |
| `src/search/` | Weighted-field BM25 ranker with strict token boundaries, year checks, recency decay, and domain equivalences. |
| `src/tools/` | Four read-only MCP tools (`search_findings`, `get_finding`, `list_topics_and_waves`, `search_self_serve_docs`) and server metadata/instructions. |
| `src/http/` | Stateless Streamable HTTP transport (`POST`/`GET`/`DELETE`/`OPTIONS /mcp`), `/health`, `/.well-known/openai-apps-challenge`, and per-IP rate limiting. |
| `src/observability/` | Privacy-safe aggregate logging (`client_family`, tool name, latency, status; never stores PII or raw user queries). |
| `src/plugin/` | Automated OpenAI and Anthropic directory policy linter. |
| `api/` | Vercel serverless entrypoints (`api/index.ts`, `api/mcp.ts`, `api/health.ts`, `api/openai-challenge.ts`). |
| `evals/` | 120-prompt golden evaluation suite (`evals/golden-120.json`), deterministic grader (`evals/run-eval.ts`), and live client QA checklist. |
| `plugin/` | Companion ChatGPT/Claude plugin manifest (`plugin.json`), skill instructions (`SKILL.md`), connector setup guide, and directory listing drafts. |
| `scripts/` | Plugin ZIP packager (`package-plugin.ts`) and live HTTPS regression checker (`verify-deployed.ts`). |
| `tests/` | Unit tests, HTTP transport tests, policy lint tests, and live contract tests (`tests/live-contract.test.ts`). |
| `docs/` | Tracked Phase 1 status, milestones, and handoff documentation. |

## Quick start and commands

Requires Node.js 20+.

```bash
npm install
npm run dev            # start local HTTP server on PORT (default 3080)
npm test               # run unit, HTTP transport, and policy lint tests (offline-safe)
npm run test:live      # verify field-for-field parity against live data.verasight.io and verasight.io/docs
npm run eval           # run 120-prompt deterministic citation, ranking, and refusal eval
npm run verify:live    # run 9-check HTTPS regression against deployed staging URL
npm run package:plugin # run directory policy lint and build dist/verasight-plugin.zip
npm run typecheck      # run TypeScript type checking
npm run build          # compile TypeScript to dist/
```

To verify a different deployment URL:

```bash
npm run verify:live https://mcp.verasight.io
```

## HTTP endpoints

- `POST /mcp`: stateless Streamable HTTP MCP endpoint (`GET /mcp` returns 405, `DELETE /mcp` returns 200, `OPTIONS /mcp` returns 204 CORS).
- `GET /health`: returns loaded manifest `generated_at`, `page_count`, `wave_count`, `docs_page_count`, and `cache_age_seconds`.
- `GET /.well-known/openai-apps-challenge`: returns plain-text `OPENAI_APPS_CHALLENGE_TOKEN` env var for OpenAI Plugin Directory domain proof.

## Data and policy boundaries

- **Public-only data:** This repository reads only published public feeds from `https://data.verasight.io/structured-output.json` and `https://www.verasight.io/docs/llms-full.txt`. Never commit raw survey files or unpublished data here.
- **Citation fidelity:** Every finding must preserve verbatim question wording, exact weighted shares, screened population labels (never generalize a subgroup to all U.S. adults), field dates, base `n`, margin of error, and canonical `data.verasight.io` URLs. Decline cleanly when the library does not cover a topic, date range, forecast, outside pollster, or unpublished demographic breakdown.
- **Directory compliance:** Every tool declares explicit `readOnlyHint: true`, `destructiveHint: false`, `idempotentHint: true`, and `openWorldHint: false` annotations. Tool descriptions and payloads must stay factual, omit internal tracking/session/request IDs, and avoid pricing or promotional copy.

## How we work

Staging (`https://verasight-mcp.vercel.app`) auto-deploys from `main`.

1. Create a short-lived branch off `main` using a clear prefix (`feat/`, `fix/`, `docs/`, `eval/`).
2. Make focused changes with tests or eval coverage for any ranking, parser, or tool behavior change.
3. Run the verification bar locally before opening a PR:
   ```bash
   npm run typecheck
   npm test
   npm run eval
   npm run package:plugin
   ```
   Hard bar: **0** type errors, all tests passing, **120/120** eval (0 untraceable numbers, 0 broken links), and **0** policy lint errors.
4. Open a pull request into `main` with a brief summary and the verification output. Do not push directly to `main`.
5. Keep commit messages present-tense lowercase with no em dashes or agent attribution trailers.
