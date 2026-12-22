# Phase 1 Plan and Status

## Goal

Ship a public, read-only Streamable HTTP MCP server over the published Verasight Data Library (`https://data.verasight.io/structured-output.json`) and Self-Serve documentation (`https://www.verasight.io/docs/llms-full.txt`), verify citation accuracy across automated evals and live Claude/ChatGPT sessions, submit to both directories, and deliver launch and upkeep documentation.

## Hard ship bar

Phase 1 is ready for directory submission when every check below holds:

- **Live contract tests (`npm run test:live`):** Field-for-field parity with live `data.verasight.io/structured-output.json` and HTTP 200 across sampled URLs.
- **120-prompt golden eval (`npm run eval`):**
  - Untraceable numbers: **0**
  - Broken or wrong links: **0**
  - Verbatim question wording: **100%**
  - Out-of-scope refusals: **>= 95%**
  - Discovery prompts with expected page in top 5: **>= 90%**
- **Directory policy linter (`npm run package:plugin`):** **0** errors; valid `dist/verasight-plugin.zip`.
- **Live HTTPS regression (`npm run verify:live`):** **9/9** passing against production URL.
- **Live client QA ([evals/d7-client-checklist.md](../evals/d7-client-checklist.md)):** 30 manual in-client checks across Claude and ChatGPT, plus a 20-answer sample batch reviewed by Verasight researchers.

## Checklist

### Done

- [x] **Data loaders and cache (`src/data/`):** Zod validation for `structured-output.json` (1,534 published pages, 39 waves, 6 categories; optional v1.1 `crosstabs` slot ready), fenced-code-safe Self-Serve docs parser (`llms-full.txt`, 16 pages / 94 sections), and singleflight 15-minute TTL cache with stale fallback.
- [x] **Search ranker (`src/search/ranker.ts`):** Weighted-field BM25 across title/slug, verbatim question wording, dek, option labels, and body; strict word boundaries (`ai` never matches `said`/`paid`); explicit year-mismatch filter; exponential recency decay for `latest`/`recent` queries; 2-term full-match and high-frequency phrase guards; narrow domain equivalences.
- [x] **Four read-only MCP tools (`src/tools/`):** `search_findings`, `get_finding`, `list_topics_and_waves`, and `search_self_serve_docs` with explicit read-only annotations, official Verasight icons/metadata, and policy-clean descriptions.
- [x] **Stateless Streamable HTTP transport (`src/http/`, `api/`):** Compatible with `2025-11-25` and `2026-07-28` MCP clients, `GET /mcp` 405, `DELETE /mcp` 200, 64 KB body cap, security headers, per-IP rate limiting (120 req/min), `/health`, `/.well-known/openai-apps-challenge`, and privacy-safe aggregate logging.
- [x] **Automated verification:** 22/22 unit/HTTP/policy tests (`npm test`), 2/2 live contract tests (`npm run test:live`), **120/120** golden eval (`npm run eval`), and **9/9** live HTTPS regression (`npm run verify:live`).
- [x] **Staging deployment:** Live on Vercel staging at `https://verasight-mcp.vercel.app/mcp` (auto-deploys from `main`).
- [x] **Plugin packaging and directory drafts:** Automated policy linter (`src/plugin/policy-lint.ts`), `npm run package:plugin` ZIP builder, [plugin/SKILL.md](../plugin/SKILL.md), [plugin/connector-setup.md](../plugin/connector-setup.md), and [plugin/directory-drafts.md](../plugin/directory-drafts.md).
- [x] **Live custom connector QA (29/30 complete) and PR #1 fixes:** Completed 15/15 Claude and 14/14 ChatGPT Desktop prompts in [evals/d7-client-checklist.md](../evals/d7-client-checklist.md) (#30 mobile MCP invocation waits on OpenAI Plugin Directory approval) and shipped all 6 live-QA fixes in PR #1 (`d202a9a`).
- [x] **Launch and handoff docs drafted:**
  - [docs/product-page-copy.md](product-page-copy.md): draft `verasight.io` product page copy (public Data Library scope)
  - [docs/install-and-prompts.md](install-and-prompts.md): user install and example-prompt guide (Claude, ChatGPT, Cursor)
  - [docs/openai-walkthrough-script.md](openai-walkthrough-script.md): 90-to-120-second walkthrough script for OpenAI Plugin Directory review
  - [docs/operations-runbook.md](operations-runbook.md): production cutover, wave refresh, upkeep checks, and privacy-safe log drain runbook

### Remaining (unblocked)

- [ ] **Post-deploy 5-prompt re-check:** Refresh connector tools and re-verify `#8` and `#15` on Claude plus `#16`, `#25`, `#29`, and the PNG icon on ChatGPT against staging (`https://verasight-mcp.vercel.app/mcp`).
- [ ] **Finalize 20-answer researcher spot-check packet:** [docs/researcher-spot-check.md](researcher-spot-check.md) holds 18/20 verbatim live answers; drop in recaptures for `#8` and `#25` after the post-deploy re-check and send for Verasight researcher review.

### Blocked on Verasight admin (production and submissions)

- [ ] **Production Vercel cutover:** Deploy project under Verasight's Vercel team, configure `mcp.verasight.io` DNS, set `OPENAI_APPS_CHALLENGE_TOKEN`, attach log drain, and pass `npm run verify:live https://mcp.verasight.io`.
- [ ] **Directory submissions:** Record walkthrough demo against production URL, finalize release notes, rebuild `dist/verasight-plugin.zip`, and submit to the Claude Connector Directory (`claude.ai/directory/manage`) and OpenAI Plugin Directory (`platform.openai.com`) once Verasight's developer orgs are ready.
- [ ] **Post-approval cross-linking:** Link `mcp.verasight.io/mcp` from `data.verasight.io`, `verasight.io`, and `llms.txt`.

## Out of scope for Phase 1

- **v1.1 demographic crosstabs:** Phase 1 ships toplines-first on live `structured-output.json` (plus featured crosstabs already published on `data.verasight.io`) for 1:1 click-through parity. `src/data/manifest-schema.ts` already includes an optional `crosstabs` slot for future approved crosstab exports.
- **Phase 2 authenticated Self-Serve tools:** Designing, quoting, and launching Self-Serve studies in chat requires Verasight's backend service contract and OAuth 2.1. Phase 1 stays strictly public and read-only.
