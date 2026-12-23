# Phase 1 Plan and Status

## Goal

Ship a public, read-only Streamable HTTP MCP server and landing page at `https://mcp.data.verasight.io` over the published Verasight Data Library (`https://data.verasight.io/structured-output.json`) and Self-Serve documentation (`https://www.verasight.io/docs/llms-full.txt`), verify citation accuracy across automated evals and live Claude/ChatGPT sessions, publish a public repository under Verasight's GitHub org, and submit to both the Claude Connector Directory and OpenAI Plugin Directory.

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
- **Live HTTPS regression (`npm run verify:live https://mcp.data.verasight.io`):** All checks passing against production (including `GET /` landing page HTTP 200).
- **Live client QA ([evals/d7-client-checklist.md](../evals/d7-client-checklist.md)):** 30 manual in-client checks across Claude and ChatGPT, plus a 20-answer sample batch reviewed by Verasight researchers.

## Done

- [x] **Data loaders and cache (`src/data/`):** Zod validation for `structured-output.json` (1,534 published pages, 39 waves, 6 categories; optional v1.1 `crosstabs` slot ready), fenced-code-safe Self-Serve docs parser (`llms-full.txt`, 16 pages / 94 sections), and singleflight 15-minute TTL cache with stale fallback.
- [x] **Search ranker (`src/search/ranker.ts`):** Weighted-field BM25 across title/slug, verbatim question wording, dek, option labels, and body; strict word boundaries; explicit year-mismatch filter; exponential recency decay for `latest`/`recent` queries; 2-term full-match and phrase guards; narrow domain equivalences.
- [x] **Four read-only MCP tools (`src/tools/`):** `search_findings`, `get_finding`, `list_topics_and_waves`, and `search_self_serve_docs` with explicit read-only annotations, human titles, Verasight icons/metadata, and policy-clean descriptions.
- [x] **Stateless Streamable HTTP transport (`src/http/`, `api/`):** Compatible with `2025-11-25` and `2026-07-28` MCP clients, `GET /mcp` 405, `DELETE /mcp` 200, 64 KB body cap, security headers, per-IP rate limiting (120 req/min), `/health`, `/.well-known/openai-apps-challenge`, and privacy-safe aggregate logging.
- [x] **Landing page container (`public/index.html`, `public/styles.css`, `public/app.js`):** Root `/` page for `https://mcp.data.verasight.io` with live `/health` stats, power-user install steps (Claude, ChatGPT, Cursor, Claude Code), one-click Copy/Open/Cursor actions, demo video slot, 4 tools and example prompts, scope/custom-research note, OG meta tags, and open-source transparency links, ready for visual design polish.
- [x] **Public GitHub repository under Verasight org:** Created public `https://github.com/Verasight/verasight-mcp` under `tommylower` for open-source transparency and linked from `public/index.html`.
- [x] **Production Vercel project and DNS verified:** `verasight-mcp` deployed on Verasight's Vercel team (`verasight-c3f00df8`, `prj_uII55Vylxh0aTMLVV8UajvRRcrYL`), AWS Route 53 CNAME + appended `_vercel` TXT live, and `mcp.data.verasight.io` verified in Vercel with TLS (`9/10` live checks passing; `GET /` landing page goes live on next production deploy).
- [x] **Automated verification:** Unit/HTTP/landing/policy tests (`npm test`), 2/2 live contract tests (`npm run test:live`), **120/120** golden eval (`npm run eval`), and live HTTPS regression (`npm run verify:live`).
- [x] **Plugin packaging and directory drafts:** Automated policy linter (`src/plugin/policy-lint.ts`), `npm run package:plugin` ZIP builder in OpenAI's Agent Plugins 1.0.0 format (`plugin/plugin.json` with `extensions.com.openai.{interface,review,publication}`, `plugin/mcp.json` with `auth.type: "none"`, `plugin/SKILL.md`, and bundled 512x512 `plugin/assets/{icon.png,logo.png}`), `plugin/claude-directory.json`, [server.json](../server.json) for the Official MCP Registry (`registry.modelcontextprotocol.io`), and complete Claude/OpenAI listing copy, form answers, tool annotation rationales, release notes, and 5+3 review cases in [plugin/directory-drafts.md](../plugin/directory-drafts.md).
- [x] **Live custom connector QA (29/30 complete) and PR #1 fixes:** Completed 15/15 Claude and 14/14 ChatGPT Desktop prompts in [evals/d7-client-checklist.md](../evals/d7-client-checklist.md) (#30 mobile MCP invocation waits on OpenAI Plugin Directory approval) and shipped all 6 live-QA fixes in PR #1 (`d202a9a`).
- [x] **Launch and handoff docs drafted:** [docs/product-page-copy.md](product-page-copy.md), [docs/install-and-prompts.md](install-and-prompts.md), [docs/openai-walkthrough-script.md](openai-walkthrough-script.md), and [docs/operations-runbook.md](operations-runbook.md).

## Path forward (ordered)

1. **Activate `mcp.data.verasight.io` DNS (Verasight Route 53):**
   - [x] Verasight added CNAME (`mcp.data.verasight.io` -> `03c6e6f36fd12f2b.vercel-dns-016.com`) and appended TXT (`_vercel.verasight.io` -> `vc-domain-verify=mcp.data.verasight.io,9f2463252075e6fbba42`); domain verified in Vercel (`verified: true`) with TLS live (`9/10` live checks passing on `mcp.data.verasight.io`, pending prod redeploy for `GET /` HTML landing page).
   - [ ] Re-run `npm run verify:live https://mcp.data.verasight.io` after deploying PR #1 to production (`10/10`).
2. **Design pass (Fable) and PR #1 merge:**
   - [ ] Design visual polish for `public/index.html` + `public/styles.css`, final square connector icon (`512x512` PNG / SVG), and OG social share graphic (`public/og-image.png`).
   - [ ] Re-verify 5 live prompts (`#8`, `#15` Claude; `#16`, `#25`, `#29` + icon ChatGPT), drop `#8` and `#25` into [docs/researcher-spot-check.md](researcher-spot-check.md) (20/20), and merge PR #1 + redeploy production `mcp.data.verasight.io`.
3. **Vercel Git auto-deploy:**
   - [ ] Confirm Verasight's Vercel project (`verasight-c3f00df8/verasight-mcp`) is linked to `Verasight/verasight-mcp` so merges to `main` auto-deploy cleanly.
4. **Demo recording and final plugin package:**
   - [ ] Record the 117-second walkthrough video against `https://mcp.data.verasight.io/mcp` using [docs/openai-walkthrough-script.md](openai-walkthrough-script.md), embed/link it in `public/index.html`, and rebuild `dist/verasight-plugin.zip` (`npm run package:plugin`).
5. **3-way directory submission call (Ben, Tyler, Tommy):**
   - [ ] Ben completes OpenAI Business Verification; set `OPENAI_APPS_CHALLENGE_TOKEN` in Vercel prod and redeploy during the call; submit to both the OpenAI Plugin Directory and Claude Connector Directory.
6. **Post-approval cross-linking and handoff:**
   - [ ] Cross-link `https://mcp.data.verasight.io` from `data.verasight.io`, `verasight.io`, and `llms.txt`; attach optional Vercel Log Drain per [docs/operations-runbook.md](operations-runbook.md).

## Out of scope for Phase 1

- **v1.1 demographic crosstabs:** Phase 1 ships toplines-first on live `structured-output.json` (plus featured crosstabs already published on `data.verasight.io`) for 1:1 click-through parity. `src/data/manifest-schema.ts` already includes an optional `crosstabs` slot for future approved crosstab exports.
- **Phase 2 authenticated Self-Serve tools:** Designing, quoting, and launching Self-Serve studies in chat requires Verasight's backend service contract and OAuth 2.1. Phase 1 stays strictly public and read-only.
