# Operations runbook: Verasight Data Library MCP

This runbook explains how to run, cut over, monitor, and troubleshoot the Verasight Data Library MCP server in production.

The server is stateless, public, and read-only. It reads only Verasight's published Data Library (`data.verasight.io`) and public Self-Serve reference documentation (`verasight.io/docs`). It has no database, holds no private survey data, and writes no user-identifying logs.

## What the server does not do

- It does not connect to private client surveys, Verasight researcher accounts, or custom research deliverables.
- It does not expose raw respondent microdata, unpublished crosstabs, or internal survey files.
- It does not let users design, quote, order, or launch Self-Serve studies in chat.

Any change that would cross one of these lines is out of scope for this server and for this runbook.

## What the server runs on and what it reads

The server runs as a serverless deployment on Vercel. It speaks stateless Streamable HTTP MCP and requires no authentication (`type: "none"`): no API key and no OAuth. It is compatible with `2025-11-25` and `2026-07-28` MCP clients.

### Endpoints

| Endpoint | Behavior |
| :- | :- |
| `POST /mcp` | MCP requests |
| `GET /mcp` | Returns 405 |
| `DELETE /mcp` | Returns 200 |
| `OPTIONS /mcp` | Returns 204 with CORS headers |
| `GET /health` | Returns HTTP 200 with a JSON body, or HTTP 503 on error |
| `GET /.well-known/openai-apps-challenge` | OpenAI domain proof, read from the `OPENAI_APPS_CHALLENGE_TOKEN` environment variable. Returns 404 when the variable is unset. |

### Health response fields

A healthy `GET /health` response is JSON with these 6 fields:

| Field | Meaning |
| :- | :- |
| `status` | Health status of the server |
| `page_count` | Number of published Data Library pages loaded |
| `wave_count` | Number of survey waves loaded |
| `docs_page_count` | Number of Self-Serve documentation pages loaded |
| `generated_at` | Build timestamp of the Data Library feed |
| `cache_age_seconds` | Age of the cached feed copy, in seconds |

### Hosts

| Environment | MCP URL | Health URL |
| :- | :- | :- |
| Production target | `https://mcp.data.verasight.io/mcp` | `https://mcp.data.verasight.io/health` |
| Staging | `https://verasight-mcp.vercel.app/mcp` | `https://verasight-mcp.vercel.app/health` |

### Upstream feeds

The server reads 2 public feeds and nothing else:

- `https://data.verasight.io/structured-output.json`: published Data Library pages. As of December 2026, the feed holds 1,534 published pages across 39 waves and 6 categories.
- `https://www.verasight.io/docs/llms-full.txt`: public Self-Serve documentation.

### Cache behavior

Each instance caches both feeds in memory for 15 minutes.

- Singleflight dedupe means concurrent requests during a refresh share one upstream fetch.
- Stale fallback means the server keeps serving the last good copy when a refresh fails.

The cache lives in instance memory, so a redeploy or cold start begins with an empty cache and fetches both feeds again.

### Tools

The server exposes 4 read-only tools: `search_findings`, `get_finding`, `list_topics_and_waves`, and `search_self_serve_docs`. Each carries `readOnlyHint: true`, `destructiveHint: false`, `idempotentHint: true`, and `openWorldHint: false`.

### Request limits and response headers

- Request bodies are capped at 64 KB. Larger bodies return HTTP 413.
- Requests are rate limited per IP at 120 requests per minute. Requests over the limit return HTTP 429 with a `Retry-After` header.
- Responses carry `X-Content-Type-Options: nosniff` and `Cache-Control: no-store`.

## Production cutover checklist for mcp.data.verasight.io

Get explicit approval from the Verasight owner of the production Vercel team before you start. Complete the steps in order.

1. **Confirm the release is green on staging.** Run `npm test`, then `npm run verify:live` with no argument. The second command runs the 9-check HTTPS regression against staging.
2. **Add the domain.** In the Vercel project's domain settings, add `mcp.data.verasight.io`.
3. **Create the DNS record.** In the `verasight.io` DNS zone, create the record that Vercel displays for the domain. Wait until Vercel reports the domain as valid and the certificate as issued.
4. **Set the challenge token.** In the Vercel project's production environment variables, set `OPENAI_APPS_CHALLENGE_TOKEN` to the token OpenAI issued for domain verification.
5. **Redeploy production.** Environment variable changes apply only to new deployments.
6. **Check health.** Request `GET https://mcp.data.verasight.io/health`. Confirm that it returns HTTP 200 and that `wave_count`, `page_count`, and `generated_at` match the current upstream feed.
7. **Check the domain proof.** Request `GET https://mcp.data.verasight.io/.well-known/openai-apps-challenge`. Confirm that it returns the token.
8. **Run the production regression.** Run `npm run verify:live https://mcp.data.verasight.io`. All 9 checks must pass.
9. **Rebuild the plugin package.** Run `npm run package:plugin`. This runs the directory policy lint and builds `dist/verasight-plugin.zip`. Confirm that the package points at `https://mcp.data.verasight.io/mcp` before any directory submission.

Directory submissions to OpenAI or Anthropic are a separate, approved step. Do not submit as part of cutover.

## How new survey waves and docs updates ship

New waves and documentation edits need no MCP redeploy. The server reads the live public feeds, so content published to `data.verasight.io` or `verasight.io/docs` appears in tool responses once the cache refreshes. That takes at most 15 minutes per instance.

### Confirm that a new wave is live

1. Wait 15 minutes after the wave deploys to `data.verasight.io`.
2. Request `GET https://mcp.data.verasight.io/health`.
3. Confirm that `wave_count` and `page_count` increased as expected and that `generated_at` matches the new feed build.
4. Optionally, call `list_topics_and_waves` from an MCP client and confirm that the new wave appears with its field dates.

### When an upstream change needs a code update

Content changes ship automatically. Schema changes do not. Update the server code when either feed changes shape, for example:

- A field in `structured-output.json` is renamed, removed, or changes type.
- A new category is added beyond the current 6 (`ai`, `culture`, `health`, `money`, `politics`, `sports`).
- The structure of `llms-full.txt` changes in a way that breaks docs excerpts or canonical `verasight.io/docs` URLs.

`npm run test:live` detects these changes. It checks field-for-field parity between tool output and `structured-output.json`, and it checks that URLs return HTTP 200.

When it fails after an upstream release, open a PR branch off `main` with the loader fix and updated tests. Deploy the fix through the normal approval path.

## Recommended upkeep routine

The recommended cadence is once a month, and again after any upstream schema change. Run these 4 commands from a clean checkout of `main`.

| Command | What it checks | Pass bar |
| :- | :- | :- |
| `npm run verify:live https://mcp.data.verasight.io` | HTTPS regression against the production endpoint | All 9 checks pass |
| `npm run test:live` | Live contract tests against `data.verasight.io/structured-output.json` | Field-for-field parity, and every URL returns HTTP 200 |
| `npm run eval` | 120-prompt deterministic citation, ranking, trap, and refusal suite | 0 untraceable numbers, 0 broken links, 100% verbatim wording, at least 95% out-of-scope refusals, at least 90% discovery in the top 5 |
| `npm run package:plugin` | Directory policy lint, then builds `dist/verasight-plugin.zip` | Lint passes and the zip builds |

Fix any miss before the next release or directory submission. Do not lower a bar.

Before merging any code change, also run `npm test`. It covers the unit, HTTP transport, and directory policy lint tests (22 tests).

During each upkeep check, also review the 4 log metrics described in the next section.

## Privacy-safe logging and Vercel Log Drain setup

### What the server logs

Each tool call writes one structured JSON log line with the event name `mcp_tool_call`. The line contains exactly 6 fields:

| Field | Meaning |
| :- | :- |
| `event` | Always `mcp_tool_call` |
| `tool` | Which of the 4 tools was called |
| `status` | Outcome of the call |
| `latency_ms` | Time to serve the call, in milliseconds |
| `empty_result` | Whether the call returned no results |
| `client_family` | One of `claude`, `chatgpt`, `cursor`, or `other` |

The server never logs raw user queries, IP addresses, or other personal data. Tool payloads contain no internal trace, session, or request IDs.

Keep it this way. Any PR that adds a log field needs a privacy review against the directory policies and `https://www.verasight.io/privacy`.

### Attach a log drain

Vercel keeps runtime logs for a limited period, so trend analysis needs a drain to an external sink. Any sink that accepts Vercel Log Drains works.

1. In the Vercel team that owns the project, open the Log Drains settings or install the sink's Vercel integration.
2. Scope the drain to the MCP project and the production environment only.
3. Select runtime (function) logs as the source. These carry the `mcp_tool_call` lines.
4. In the sink, filter on `event` equal to `mcp_tool_call` and parse the line as JSON.
5. Make one tool call against production and confirm that a parsed event arrives with only the 6 fields above.

Confirm current plan limits for both Vercel and the sink before you enable the drain.

Vercel platform request logs can include client IP addresses. Exclude platform request logs from the drain so only application `mcp_tool_call` lines are forwarded.

### Metrics to watch

1. **Call volume by `client_family`.** Shows which clients use the server and whether a directory listing changed usage.
2. **`empty_result` rate.** A rising rate can mean that users ask about topics the Data Library does not cover, or that search ranking regressed. Check it per tool.
3. **Error rate.** The share of calls where `status` is not a success. A sudden rise can point to an upstream feed problem or a schema change.
4. **p95 `latency_ms`.** Spikes that recur roughly every 15 minutes can indicate cache refreshes. A sustained rise can point to slow upstream fetches or frequent cold starts.

This runbook sets no alert thresholds. Establish a baseline from the first weeks of production data, then alert on departures from it.

## Troubleshooting common incidents

| Symptom | Likely cause | What to do |
| :- | :- | :- |
| Tool calls succeed but miss the newest wave during an upstream outage | A feed refresh failed, and the server is serving its last good cached copy (stale fallback) | Confirm the outage by requesting the feed URL directly. No MCP action is needed. The cache refreshes on the next successful fetch after the feed recovers. |
| Tool calls return errors on a fresh instance during an upstream outage | A cold instance has no cached copy to fall back on | Restore the upstream feed. Do not redeploy the MCP server, because a redeploy clears every warm cache. |
| `/health` returns HTTP 503 | The health check hit an error. An unreachable upstream feed on a cold instance is one possible cause. | Request both feed URLs directly and check the function logs. If the feeds are reachable, run `npm run test:live` to rule out a schema change. |
| `/health` shows old `wave_count`, `page_count`, or `generated_at` more than 15 minutes after a wave deploy | The upstream deploy did not publish a new `structured-output.json`, or refreshes are failing | Request the feed URL and check its contents first. If the feed is current, check `cache_age_seconds` and the logs for errors, and run `npm run test:live` to rule out a schema change. |
| HTTP 413 on `POST /mcp` | The request body exceeds the 64 KB cap | This is expected behavior. The client must send a smaller request. |
| HTTP 429 on `POST /mcp` | One IP exceeded 120 requests per minute | This is expected behavior. The client must wait for the interval in the `Retry-After` header and retry. If many legitimate users share one IP, review the limit in code through a PR. |
| `/.well-known/openai-apps-challenge` returns 404 | `OPENAI_APPS_CHALLENGE_TOKEN` is not set in the production environment, or it was set without a redeploy | Set the variable in the Vercel project's production environment, redeploy, and request the path again. |
| `npm run package:plugin` or `npm test` fails on the directory policy lint | A tool description, title, annotation, or output shape violates directory policy | Read the lint output. Restore strictly factual descriptions and the 4 required annotations, and remove any internal IDs from payloads. Rerun the command. |
| `npm run test:live` fails after an upstream release | A schema change in `structured-output.json`, or a published page URL that no longer returns 200 | For a schema change, update the loader and tests in a PR. For a broken URL, report it to the Data Library maintainers, because the fix belongs upstream. |
| `npm run eval` falls below a pass bar | A ranking or citation regression, or upstream content that changed an expected answer | Inspect the failing prompts. Fix the code if behavior regressed. Update an expected value only when the published source changed. |

## Reference links and contacts

- Data Library: `https://data.verasight.io`
- Source reports: `https://reports.verasight.io`
- Self-Serve documentation: `https://www.verasight.io/docs`
- FAQ: `https://www.verasight.io/docs/help/faq`
- Privacy policy: `https://www.verasight.io/privacy`
- Terms: `https://www.verasight.io/terms`
- Research questions about published findings: `research@verasight.io`
