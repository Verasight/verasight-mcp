# verasight-mcp

## What this is

Public, read-only Streamable HTTP MCP server and companion ChatGPT/Claude plugin package for Verasight's published survey research (`data.verasight.io`) and Self-Serve documentation (`verasight.io/docs`).

## Org

Verasight (client engagement through Wave in Progress). Primary public GitHub target: `Verasight/verasight-mcp` (daily account `tommylower`).

## Where things live

- `AGENTS.md` (and `CLAUDE.md` symlink): project rules, routing, and boundaries.
- `README.md`: repository overview, commands, and PR workflow.
- `CONTRIBUTING.md`: first steps, starter work queue, PR bar, and QA issue format for collaborators and their agents.
- `docs/PHASE-1-STATUS.md`: tracked Phase 1 plan, ship bar, and done vs. remaining checklist.
- `workspace/` (optional, local-only, ignored via `.git/info/exclude` and `.vercelignore`): local operator notes when present on disk (`README.md`, `PROJECT.md`, `plans/`). Not committed or required on fresh clones.
- Live public data source: `https://data.verasight.io/structured-output.json` and `https://data.verasight.io/search-index.json` (plus `https://www.verasight.io/docs/llms-full.txt`).
- Related repositories (separate checkouts, not required to work in this repo):
  - `proj-vera-data-library`: owns raw survey inputs, canonical pipeline, and `data.verasight.io` publishing. Never copy raw or unapproved files here.
  - `verasight-commercial-visibility`: owns `verasight.io` SEO/AEO and Peec tracking.

## Project rules

- **Startup:** Read this file, `README.md`, `CONTRIBUTING.md`, `docs/PHASE-1-STATUS.md`, and `workspace/PROJECT.md` (if present locally), then run `git status` and `git worktree list` before editing. Leave uncommitted work you did not make alone.
- **Public-only data boundary:** This repository and server may read only published, audited public artifacts (`data.verasight.io` and `verasight.io/docs`). Never copy confidential `data/raw/`, `data/processed/`, or unapproved `data/canonical/` files from `proj-vera-data-library` into this repo.
- **Citation fidelity:** Every finding response must preserve verbatim question wording, exact weighted shares, screened population, field dates, base `n`, margin of error, and canonical `data.verasight.io` URLs. Decline cleanly when the library has no data on a topic, date range, forecast, or unpublished subgroup.
- **No tracking or ads in tool responses:** Omit internal trace, session, and request IDs from tool payloads; keep tool descriptions and outputs strictly factual (OpenAI and Anthropic directory policies).
- **Platform compatibility:** Serve Streamable HTTP in stateless mode (`type: "none"` auth for Phase 1 public tools) with explicit `readOnlyHint`, `destructiveHint`, and `openWorldHint` annotations on every tool.
- **Git & GitHub:** Use PR branches off `main` (`feat/`, `fix/`, `docs/`, `eval/`, `wave/`); do not push directly to `main`. Present-tense lowercase commit summaries, no agent attribution trailers. (Repo maintainer account for `Verasight`: `tommylower`; run `gh auth switch -h github.com -u tommylower` before `gh` commands.)
- **Docs style:** Neutral tone, no em dashes.
- **When to pause:** Pause before deploying to Verasight's production Vercel team, submitting to OpenAI or Anthropic directories, or sending external emails.

## Skills used

- `workspace-setup`: local workspace structure and hygiene.
- `vercel-deploy`: Vercel staging and production deployment checks.
- `tdd`: test-first development for data loaders, search ranking, and deterministic eval graders.
- `wrap-up`: close-out decisions, lessons, and Romulus vault handoff.
