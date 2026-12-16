# verasight-mcp

## What this is

Public, read-only Streamable HTTP MCP server and companion ChatGPT/Claude plugin package for Verasight's published survey research (`data.verasight.io`) and Self-Serve documentation (`verasight.io/docs`).

## Org

Verasight (client engagement through Wave in Progress). GitHub target: `waveinprogress/verasight-mcp` (daily account `tommylower`).

## Where things live

- `AGENTS.md` (and `CLAUDE.md` symlink): project rules, routing, and boundaries.
- `README.md`: repository overview and file map.
- `workspace/` (local, ignored via `.git/info/exclude` and `.vercelignore`): operator coordination (`README.md`, `PROJECT.md`, `plans/`).
- Live public data source: `https://data.verasight.io/structured-output.json` and `https://data.verasight.io/search-index.json` (plus `https://www.verasight.io/docs/llms-full.txt`).
- Sibling repositories under `../`:
  - `../proj-vera-data-library/`: owns raw survey inputs, canonical pipeline, and `data.verasight.io` publishing. Never copy raw or unapproved files here.
  - `../verasight-commercial-visibility/`: owns `verasight.io` SEO/AEO and Peec tracking.

## Project rules

- **Startup:** Read this file, `workspace/PROJECT.md`, and run `git status` and `git worktree list` before editing. Leave uncommitted work you did not make alone.
- **Public-only data boundary:** This repository and server may read only published, audited public artifacts (`data.verasight.io` and `verasight.io/docs`). Never copy confidential `data/raw/`, `data/processed/`, or unapproved `data/canonical/` files from `proj-vera-data-library` into this repo.
- **Citation fidelity:** Every finding response must preserve verbatim question wording, exact weighted shares, screened population, field dates, base `n`, margin of error, and canonical `data.verasight.io` URLs. Decline cleanly when the library has no data on a topic, date range, forecast, or unpublished subgroup.
- **No tracking or ads in tool responses:** Omit internal trace, session, and request IDs from tool payloads; keep tool descriptions and outputs strictly factual (OpenAI and Anthropic directory policies).
- **Platform compatibility:** Serve Streamable HTTP in stateless mode (`type: "none"` auth for Phase 1 public tools) with explicit `readOnlyHint`, `destructiveHint`, and `openWorldHint` annotations on every tool.
- **Git & GitHub:** Use `tommylower` for `waveinprogress` remotes (`gh auth switch -h github.com -u tommylower` before `gh` commands). Present-tense lowercase commit summaries, no agent attribution trailers, neutral branch prefixes (`wave/`, `fix/`, `docs/`, `feat/`).
- **Docs style:** Neutral tone, no em dashes.
- **When to pause:** Pause before creating the GitHub remote, deploying to Verasight's production Vercel team, submitting to OpenAI or Anthropic directories, or sending external emails.

## Skills used

- `workspace-setup`: local workspace structure and hygiene.
- `vercel-deploy`: Vercel staging and production deployment checks.
- `tdd`: test-first development for data loaders, search ranking, and deterministic eval graders.
- `wrap-up`: close-out decisions, lessons, and Romulus vault handoff.
