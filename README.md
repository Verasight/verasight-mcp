# Verasight MCP

Public, read-only Streamable HTTP Model Context Protocol (MCP) server and companion ChatGPT/Claude plugin package for the [Verasight Data Library](https://data.verasight.io) and [Verasight Self-Serve Docs](https://www.verasight.io/docs).

## Layout

| Path | Role |
| --- | --- |
| `src/data/` | Zod manifest schema (`structured-output.json`), Self-Serve docs parser (`llms-full.txt`), and TTL in-memory store with singleflight caching. |
| `src/search/` | Weighted-field BM25 + lexical ranker with strict token boundaries, year checks, and recency decay. |
| `src/tools/` | Four read-only MCP tool handlers (`search_findings`, `get_finding`, `list_topics_and_waves`, `search_self_serve_docs`) and MCP server registration. |
| `src/http/` | Stateless Streamable HTTP transport (`POST`/`GET`/`DELETE`/`OPTIONS /mcp`), `/health`, `/.well-known/openai-apps-challenge`, and per-IP rate limiting. |
| `src/node-server.ts` | Local Node HTTP server entrypoint. |
| `api/` | Vercel serverless function entrypoints (`api/mcp.ts`, `api/health.ts`, `api/openai-challenge.ts`). |
| `evals/` | 120-prompt golden evaluation suite (`evals/golden-120.json`) and deterministic pass-bar grader (`evals/run-eval.ts`). |
| `plugin/` | Companion ChatGPT/Claude skill instructions (`SKILL.md`) and directory listing drafts (`directory-drafts.md`). |
| `tests/` | Unit tests, HTTP transport tests, and live contract tests (`tests/live-contract.test.ts`). |
| `workspace/` | Local ignored operator notes and active Phase 1 plan (not committed or deployed). |

## Commands

```bash
npm install
npm run dev          # start local HTTP server on PORT (default 3080)
npm test             # run unit and HTTP server tests (offline-safe)
npm run test:live    # run live contract tests against data.verasight.io and verasight.io/docs
npm run eval           # run 120-prompt deterministic citation and ranking evaluation
npm run verify:live    # run end-to-end HTTPS regression against deployed URL (default staging)
npm run package:plugin # lint OpenAI/Anthropic directory policy and build dist/verasight-plugin.zip
npm run typecheck      # run TypeScript type checking
npm run build          # compile to dist/
```

## Endpoints

- `POST /mcp` (stateless Streamable HTTP MCP endpoint; `GET /mcp` returns 405, `DELETE /mcp` returns 200)
- `GET /health` (returns loaded manifest `generated_at`, `page_count`, `wave_count`, `docs_page_count`, and `cache_age_seconds`)
- `GET /.well-known/openai-apps-challenge` (returns plain-text `OPENAI_APPS_CHALLENGE_TOKEN` env var when configured)

## Data boundary

This repository reads only audited public files served by `data.verasight.io` and `verasight.io/docs`. Confidential raw survey files and canonical pipeline code remain exclusively in `../proj-vera-data-library/`.
