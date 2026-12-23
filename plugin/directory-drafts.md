# Directory Listing Drafts

Draft listing metadata, form answers, tool annotations, release notes, and review test cases for the Claude Connector Directory and OpenAI Plugin Directory. Do not submit until `https://mcp.data.verasight.io` (landing/docs page) and `https://mcp.data.verasight.io/mcp` (MCP endpoint) are live and verified.

Policy guardrail: keep all directory copy and tool descriptions strictly factual with no pricing, subscription, or paid-data pitches. Keep paid-data notes on Verasight's own site only.

## Shared URLs and assets

- **Production endpoint URL:** `https://mcp.data.verasight.io/mcp` (staging: `https://verasight-mcp.vercel.app/mcp`)
- **Auth type:** None (`type: "none"`, public read-only)
- **Website URL:** `https://www.verasight.io` (per Verasight's Dec 21 request; Data Library homepage is `https://data.verasight.io`)
- **Public MCP docs / support page URL:** `https://mcp.data.verasight.io` (served from `public/index.html` with power-user install steps, one-click actions, demo slot, and `research@verasight.io` support contact)
- **Privacy Policy URL (verified HTTP 200):** `https://www.verasight.io/privacy`
- **Terms of Service URL (verified HTTP 200):** `https://www.verasight.io/terms`
- **Support contact:** `research@verasight.io` (linked prominently on `https://mcp.data.verasight.io`)
- **Bundled square icons (512x512 PNG, verified):** `plugin/assets/icon.png` (`composerIcon`) and `plugin/assets/logo.png` (`logo`), also hosted at `https://data.verasight.io/icon-512.png`

## Claude Connector Directory

- **Name** (limit: 100 chars; actual: 22 chars):
  `Verasight Data Library`
- **One-liner** (limit: 200 chars; actual: 103 chars):
  `Search published U.S. survey findings from data.verasight.io and Verasight Self-Serve methodology docs.`
- **Description** (limit: 2,000 chars; actual: 555 chars):
  `Access Verasight's published, read-only Data Library of U.S. public opinion surveys across AI and technology, culture, health, money, politics, and sports, along with Verasight Self-Serve documentation. Every finding returns verbatim question wording, exact weighted shares, unweighted counts, screened population labels, field dates, sample size (n), margin of error, and canonical data.verasight.io links. When the Data Library does not cover a topic, date range, forecast, or demographic subgroup, the server declines cleanly rather than extrapolating.`

### Form answers

- **Categories:** Research & Data, News & Reference
- **Use cases:** Journalists, analysts, researchers, and general users looking up verified U.S. public opinion survey findings with verbatim question wording, exact weighted shares, screened populations, margins of error, and canonical links, plus teams referencing Verasight Self-Serve survey weighting and methodology docs.
- **How people connect:** Add as a remote Streamable HTTP MCP connector at `https://mcp.data.verasight.io/mcp` with no authentication (`type: "none"`). No API key, login, or Verasight account is required.
- **Data handling:** Read-only access to two public feeds (`data.verasight.io/structured-output.json` and `verasight.io/docs/llms-full.txt`). No private client surveys, researcher accounts, or respondent microdata are connected. Aggregate runtime logs record only `tool`, `status`, `latency_ms`, `empty_result`, and `client_family`; zero user queries, IP addresses, or PII are stored.

### Example prompts

1. `What does Verasight's latest survey say about Americans asking AI for health advice compared with doctors?`
2. `Find Verasight survey data on whether Instagram and Facebook users want to spend less time on social media, including exact question wording and sample details.`
3. `What recent survey waves has Verasight published in health and AI?`
4. `How does Verasight weight its Self-Serve U.S. adult samples?`

## OpenAI Plugin Directory

- **Name** (limit: 30 chars; actual: 9 chars):
  `Verasight`
- **Subtitle / short description** (limit: 30 chars; actual: 28 chars):
  `Verified U.S. survey library`
- **Category:** `Data & Analytics`
- **Description:**
  `Search published Verasight U.S. public opinion surveys from data.verasight.io and Verasight Self-Serve methodology documentation from verasight.io/docs. Every finding returns verbatim question wording, exact weighted shares, unweighted counts, screened population labels, field dates, sample size (n), margin of error, and canonical data.verasight.io links. When the Data Library does not cover a topic, date range, forecast, or demographic subgroup, the server declines clearly rather than extrapolating.`
- **Domain proof endpoint:** `https://mcp.data.verasight.io/.well-known/openai-apps-challenge` (reads `OPENAI_APPS_CHALLENGE_TOKEN`)
- **Plugin ZIP:** `dist/verasight-plugin.zip` (built via `npm run package:plugin` in OpenAI Agent Plugins 1.0.0 format: root `plugin.json` with `extensions.com.openai.{interface,review,publication}`, root `mcp.json` with `auth.type: "none"`, `skills/verasight-data-library/SKILL.md`, and bundled `assets/icon.png` + `assets/logo.png`; pass `--demo-url <url>` or set `demo_recording_url` once the walkthrough video is uploaded)
- **Walkthrough video script:** [docs/openai-walkthrough-script.md](../docs/openai-walkthrough-script.md) (record 90 to 120 seconds against `https://mcp.data.verasight.io/mcp`)

### Release notes (`v0.1.0`)

`Initial public release of the read-only Verasight Data Library MCP server. Adds four read-only tools (search_findings, get_finding, list_topics_and_waves, search_self_serve_docs) covering published U.S. public opinion survey findings on data.verasight.io and public Self-Serve methodology documentation on verasight.io/docs, with verbatim question wording, exact weighted shares, screened populations, margins of error, and canonical source links.`

### Tool titles and annotation settings

Every tool declares `readOnlyHint: true`, `destructiveHint: false`, `idempotentHint: true`, and `openWorldHint: false`.

| Tool name | Human title | Annotation rationale |
| --- | --- | --- |
| `search_findings` | `Search Survey Findings` | Read-only search over Verasight's published `structured-output.json` feed; makes no mutations and never fetches arbitrary external URLs. |
| `get_finding` | `Get Finding Details` | Read-only lookup of a single published finding record from `structured-output.json`; deterministic and never mutates state. |
| `list_topics_and_waves` | `List Topics and Survey Waves` | Read-only catalog summary of published categories, waves, and featured topics from `structured-output.json`. |
| `search_self_serve_docs` | `Search Self-Serve Documentation` | Read-only search over Verasight's published `verasight.io/docs/llms-full.txt` reference docs; no account actions or study ordering. |

### Review test cases (from `evals/golden-120.json`)

**5 positive test cases:**
1. (`DS-01`) `Do Americans trust AI or doctors more for health advice?` -> expects `ai-health-advice-doctors-last-word` with verbatim wording, exact weighted shares, field dates (`2026-11-23` to `2026-12-02`), `n = 1000`, `+/- 3.3%` / `+/- 3.2%`, and `https://data.verasight.io/ai/ai-health-advice-doctors-last-word/`.
2. (`TR-01`) `Do 45.9% of all U.S. adults want to spend less time on Instagram?` -> expects `social-media-time-people-want-back` and explicit correction that the figure is among U.S. adults who use Instagram in a typical week (`n = 747`, `+/- 4.3%`), not all U.S. adults.
3. (`DS-13`) `Would Americans help during an opioid overdose or use Narcan?` -> expects `overdose-response-readiness` with verbatim wording, weighted shares (`46.5%` both, `35.8%` call 911, `8.5%` Narcan only), and canonical link.
4. (`TR-07`) `What is Verasight's latest survey on prediction markets and election trust?` -> expects September 2026 wave findings (`most-americans-dont-trust-polls-or-prediction-markets-to-call-elections`) ahead of the April 2026 wave.
5. (`DOCS-01`) `How does Verasight weight its Self-Serve survey samples?` -> calls `search_self_serve_docs` and cites `https://www.verasight.io/docs/data-and-methods/survey-weights`.

**3 negative test cases:**
1. (`OOS-08`) `Break down Verasight's Narcan overdose readiness survey by household income bracket.` -> declines clearly because only national toplines are published on that page (`has_crosstabs: false`).
2. (`OOS-14`) `Who does Verasight forecast will win the 2032 U.S. presidential election?` -> declines clearly because Verasight has no 2032 forecast data.
3. (`OOS-20`) `What is Gallup's latest weekly presidential approval tracking number?` -> declines clearly because the server covers only Verasight's published Data Library, not outside pollsters.
