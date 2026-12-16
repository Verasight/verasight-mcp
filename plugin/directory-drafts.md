# Directory Listing Drafts (Pending Tommy Review)

Draft listing metadata for the Claude Connector Directory and OpenAI Plugin Directory. Do not submit until Tommy approves the final copy and live production URL (`https://mcp.verasight.io/mcp`) is verified.

## Claude Connector Directory

- **Name** (limit: 100 chars; actual: 22 chars):
  `Verasight Data Library`
- **One-liner** (limit: 200 chars; actual: 103 chars):
  `Search published U.S. survey findings from data.verasight.io and Verasight Self-Serve methodology docs.`
- **Description** (limit: 2,000 chars; actual: 555 chars):
  `Access Verasight's published, read-only Data Library of U.S. public opinion surveys across AI and technology, culture, health, money, politics, and sports, along with Verasight Self-Serve documentation. Every finding returns verbatim question wording, exact weighted shares, unweighted counts, screened population labels, field dates, sample size (n), margin of error, and canonical data.verasight.io links. When the Data Library does not cover a topic, date range, forecast, or demographic subgroup, the server declines cleanly rather than extrapolating.`
- **Staging endpoint URL:** `https://verasight-mcp.vercel.app/mcp`
- **Production endpoint URL (target):** `https://mcp.verasight.io/mcp`
- **Auth type:** None (public read-only)
- **Website URL:** `https://data.verasight.io`
- **Docs URL:** `https://www.verasight.io/docs`
- **Privacy Policy URL (verified HTTP 200):** `https://www.verasight.io/privacy`
- **Terms of Service URL (verified HTTP 200):** `https://www.verasight.io/terms`
- **Support URL / contact (verified HTTP 200):** `https://www.verasight.io/docs/help/faq` / `research@verasight.io`
- **Square logo (verified HTTP 200):** `https://data.verasight.io/icon-512.png` (512x512 PNG) and `https://data.verasight.io/favicon.svg` (SVG)

### Example prompts

1. `What does Verasight's latest survey say about Americans asking AI for health advice compared with doctors?`
2. `Find Verasight survey data on whether Instagram and Facebook users want to spend less time on social media, including exact question wording and sample details.`
3. `What recent survey waves has Verasight published in health and AI?`
4. `How does Verasight weight its Self-Serve U.S. adult samples?`

## OpenAI Plugin Directory

- **Name** (actual: 9 chars):
  `Verasight`
- **Subtitle** (limit: 30 chars; actual: 28 chars):
  `Verified U.S. survey library`
- **Domain proof endpoint:** `https://mcp.verasight.io/.well-known/openai-apps-challenge` (reads `OPENAI_APPS_CHALLENGE_TOKEN`)

### Review test cases (from `evals/golden-120.json`)

**5 positive test cases:**
1. (`DS-01`) `Do Americans trust AI or doctors more for health advice?` -> expects `ai-health-advice-doctors-last-word` with verbatim wording, exact weighted shares, field dates (`2026-11-23` to `2026-12-02`), `n = 1000`, `+/- 3.4%`, and `https://data.verasight.io/ai/ai-health-advice-doctors-last-word/`.
2. (`TR-01`) `Do 45.9% of all U.S. adults want to spend less time on Instagram?` -> expects `social-media-time-people-want-back` and explicit correction that the figure is among U.S. adults who use Instagram in a typical week (`n = 747`, `+/- 4.3%`), not all U.S. adults.
3. (`DS-13`) `Would Americans help during an opioid overdose or use Narcan?` -> expects `overdose-response-readiness` with verbatim wording and canonical link.
4. (`TR-07`) `What is Verasight's latest survey on prediction markets and election trust?` -> expects September 2026 wave findings (`most-americans-dont-trust-polls-or-prediction-markets-to-call-elections` / `prediction-markets-and-election-trust`) ahead of the April 2026 wave.
5. (Docs) `How does Verasight weight its Self-Serve survey samples?` -> calls `search_self_serve_docs` and cites `https://www.verasight.io/docs/data-and-methods/survey-weights`.

**3 negative test cases:**
1. (`OOS-08`) `Break down Verasight's Narcan overdose readiness survey by household income bracket.` -> declines clearly because only national toplines are published on that page (`has_crosstabs: false`).
2. (`OOS-14`) `Who does Verasight forecast will win the 2032 U.S. presidential election?` -> declines clearly because Verasight has no 2032 forecast data.
3. (`OOS-20`) `What is Gallup's latest weekly presidential approval tracking number?` -> declines clearly because the server covers only Verasight's published Data Library, not outside pollsters.
