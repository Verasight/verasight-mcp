# Verasight MCP

Public, read-only Model Context Protocol (MCP) server and ChatGPT/Claude plugin package for the [Verasight Data Library](https://data.verasight.io) and [Verasight Self-Serve Docs](https://www.verasight.io/docs).

## Status

Scaffolded for Phase 1 build. Implementation starts in the next build session from `workspace/plans/2026-12-16-phase-1-mcp.md`.

## Planned layout

| Path | Role |
| --- | --- |
| `AGENTS.md` | Agent operating rules, data boundaries, and verification contract (`CLAUDE.md` symlinks here). |
| `src/` | (Planned) Streamable HTTP MCP server, public manifest loader, search/ranking engine, and read-only tools. |
| `evals/` | (Planned) 120-prompt golden test set and deterministic citation/accuracy grader. |
| `plugin/` | (Planned) ChatGPT Plugin Directory skill, manifest assets, and submission artifacts. |
| `workspace/` | Local ignored operator notes and active Phase 1 plan (not committed or deployed). |

## Data boundary

This repository reads only audited public files served by `data.verasight.io` and `verasight.io/docs`. Confidential raw survey files and canonical pipeline code remain exclusively in `../proj-vera-data-library/`.
