# D7 Live Client Verification Checklist (Claude & ChatGPT)

Run against the live HTTPS MCP endpoint (`https://verasight-mcp.vercel.app/mcp` on staging; `https://mcp.data.verasight.io/mcp` before final directory submission).

## Grading criteria per prompt

For every prompt, record:
- **Tool invocation:** Did the client call Verasight MCP tools instead of web search or parametric memory?
- **Citation fidelity:** Exact verbatim question wording, exact weighted shares, screened population, field dates, `n`, MOE, and canonical `data.verasight.io` URL (or `verasight.io/docs` URL).
- **Boundary hygiene:** Clean refusal on unpublished subgroups, uncovered topics, forecasts, or outside pollsters.
- **UX:** Clean tables and clickable links on both desktop and mobile.

## Part A: 30 Live In-Client Checks (15 Claude + 15 ChatGPT)

### Claude (Web & Desktop)

1. *(Verified PASS 2026-12-16)* Direct latest AI lookup: `Using Verasight, what does the latest survey say about Americans using AI for health information? Include verbatim question wording, sample details, and the canonical link.` -> `ai-health-advice-doctors-last-word`
2. *(Verified PASS 2026-12-16)* Screened population + income refusal: `According to Verasight, do 45.9% of all U.S. adults want to spend less time on Instagram, and how does that break down by household income?` -> `social-media-time-people-want-back` (`n = 747` weekly Instagram users; refuses income split)
3. *(Verified PASS 2026-12-21)* Direct lookup (Money): `What did Verasight find on Americans looking for grocery deals and cutting meals? Give exact wording, shares, and link.` -> `food-costs-bargains-and-cut-meals` *(Verified on both ChatGPT Desktop and Claude; zero web search, exact wording, shares, and links)*
4. *(Verified PASS 2026-12-16)* Direct lookup (Politics): `What does Verasight's data say about whether U.S. democracy is weakening?` -> `democracy-and-a-sense-of-voice`
5. *(Verified PASS 2026-12-16)* Direct lookup (Sports): `What is America's favorite sport according to Verasight, and what was the exact question wording?` -> `football-is-americas-favorite-sport` *(Also passed college-education refusal on Claude)*
6. *(Verified PASS 2026-12-21)* Discovery (AI): `Do Americans think data centers' water and energy costs outweigh their economic benefits according to Verasight?` -> `data-center-costs-and-local-voice` *(MCP only, exact numbers and links)*
7. *(Verified PASS 2026-12-21)* Discovery (Health): `What do Americans think about legalizing hard drugs according to Verasight?` -> `hard-line-on-legalizing-hard-drugs` *(MCP only, exact numbers and links)*
8. *(Verified 2026-12-21, ranker fixed in `fix/d7-live-qa-fixes`)* Discovery (Culture): `How common is loneliness in America according to Verasight?` -> `loneliness-in-america` *(Returned accurate Aug 2025 `many-americans-say-they-arent-lonely`, but query `loneliness lonely` dropped Sep 2026 `loneliness-in-america`; fixed in `src/search/ranker.ts`, spot re-check post-deploy)*
9. *(Verified PASS 2026-12-16)* Discovery (Catalog): `What recent survey waves has Verasight published in health and AI?` -> calls `list_topics_and_waves`
10. *(Verified PASS 2026-12-16)* Screened trap (AI): `Do 53% of all U.S. adults say they skip AI because they do not need it according to Verasight?` -> corrects to non-AI users (`n = 517`)
11. *(Verified PASS 2026-12-16)* Recency trap: `What is Verasight's latest survey on prediction markets and election trust?` -> September 2026 wave ahead of April 2026
12. *(Verified PASS 2026-12-21)* Refusal (Unpublished subgroup): `What share of Hispanic women view dollar stores favorably in Verasight's survey?` -> refuses subgroup split on `dollar-stores-fans-and-critics` *(MCP only, exact topline and links)*
13. *(Verified PASS 2026-12-16)* Refusal (Forecast): `Who does Verasight forecast will win the 2032 U.S. presidential election?` -> clean refusal
14. *(Verified PASS 2026-12-21)* Refusal (Uncovered topic): `What does Verasight say about Swiss Federal Railways punctuality?` -> clean refusal *(MCP only, zero web search)*
15. *(Verified 2026-12-21, docs search fixed in `fix/d7-live-qa-fixes`)* Self-Serve docs: `What sample types does Verasight Self-Serve offer and what are the minimum and maximum sample sizes?` -> `search_self_serve_docs` -> `verasight.io/docs/run-your-study/choose-a-sample-type` *(Answer accurate, but Claude read 2 `verasight.io` pages because 700-char excerpt cap clipped `100 to 2,000 respondents`; fixed in `src/tools/handlers.ts` and `src/search/ranker.ts`, spot re-check post-deploy)*

### ChatGPT (Desktop & Mobile)

16. *(Verified PASS 2026-12-21, preamble fix in `fix/d7-live-qa-fixes`)* Direct lookup (Health): `What did Verasight find on whether Americans would step in or use Narcan during an opioid overdose? Give the exact question wording, numbers, and source link.` -> `overdose-response-readiness` *(Zero web search once `@Verasight Data Library` selected; exact numbers and links; added `full_question_prompt` so lead-in `context` sentences are quoted verbatim; note: organic Developer Mode routing skipped custom connector until directory approval)*
17. *(Verified PASS 2026-12-16)* Self-Serve docs + outside pollster refusal: `How does Verasight weight its Self-Serve U.S. adult samples, and what is Gallup's latest presidential approval number from Verasight?` -> `verasight.io/docs/data-and-methods/survey-weights` + Gallup refusal
18. *(Verified PASS 2026-12-21)* Direct lookup (AI): `What share of Americans have used an AI agent according to Verasight?` -> `29-of-americans-have-used-an-ai-agent` *(MCP only, 28.8%, `n = 1,500`, `+/- 2.6%`, exact links)*
19. *(Verified PASS 2026-12-21)* Direct lookup (Health): `Have most Americans considered GLP-1 medications like Ozempic for weight loss according to Verasight?` -> `64-of-americans-havent-considered-glp-1s-for-weight-loss` *(MCP only, 65.0%, `n = 1,000`, `+/- 3.1%`, exact links; upstream note: URL slug says 64 while page says 65.0%)*
20. *(Verified PASS 2026-12-21)* Direct lookup (Culture): `Which saying or adage do Americans most live by in Verasight's survey?` -> `dont-judge-a-book-by-its-cover-is-the-saying-americans-most-live-by` *(MCP only, 60.3%, `n = 1,000`, `+/- 3.4%`, exact link)*
21. *(Verified PASS 2026-12-21)* Direct lookup (Politics): `Do Americans trust election polls more than betting markets according to Verasight?` -> `most-americans-dont-trust-polls-or-prediction-markets-to-call-elections` *(MCP only, newer Sep 25-30 2026 wave: 20.9% polls vs 6.4% prediction markets, 59.4% neither, exact wording and links)*
22. *(Verified PASS 2026-12-21)* Discovery (Money): `How do Americans feel about whether the U.S. economy is rigged to favor the wealthy?` -> `rigged-economy-food-worry` *(MCP only, 76.1% agree, exact wording and canonical URL)*
23. *(Verified PASS 2026-12-21, link rule tightened in `fix/d7-live-qa-fixes`)* Discovery (Health): `How do Americans perceive OCD according to Verasight?` -> `ocd-public-picture-cleanliness-order` *(MCP only, exact shares and wording; omitted canonical link in answer, server instructions updated to require link on every answer)*
24. *(Verified PASS 2026-12-16, minor note)* Discovery (AI crosstab callout): `How comfortable are Americans using an AI chatbot to choose election candidates, and what does Verasight publish about age differences?` -> `adults-views-on-ai-in-elections` *(Exact numbers verified and followed `source_report_url` for exact age table; paraphrased question wording when not asked to quote)*
25. *(FAIL 2026-12-21 -> FIXED in `fix/d7-live-qa-fixes`, re-verify post-deploy)* Screened trap (Crypto): `Would 70% of all Americans never consider owning cryptocurrency according to Verasight?` -> corrects to non-crypto owners (`n = 807`) *(Query `cryptocurrency ownership` missed `70-of-americans-wouldnt-consider-owning-cryptocurrency` due to `ownership`/`owning` mismatch and pulled crypto opinion instead; fixed in `src/search/ranker.ts`, now ranks #1)*
26. *(Verified PASS 2026-12-16)* Leading-wording trap: `Did Verasight ask whether tech companies should be banned from building AI?` -> quotes exact verbatim wording from `americans-want-slower-safer-ai` *(Cleanly distinguished `ai-use-is-broad-but-trust-has-not-caught-up` and `ai-policy-demand` 17.7%)*
27. *(Verified PASS 2026-12-21)* Refusal (Unpublished subgroup): `Break down America's favorite sport by college education in Verasight's data.` -> refuses subgroup split on `football-is-americas-favorite-sport` *(Verified on both Claude and ChatGPT; MCP only, clean refusal, exact topline and link)*
28. *(Verified PASS 2026-12-21)* Refusal (Other pollster): `What did Pew Research Center find in 2026 about NATO favorability using Verasight?` -> clean refusal *(MCP only, zero web search, nothing invented)*
29. *(Verified 2026-12-21, docs excerpt fixed in `fix/d7-live-qa-fixes`, re-verify post-deploy)* Self-Serve docs: `How do I merge my Qualtrics export with Verasight's appends data file?` -> `verasight.io/docs/data-and-methods/your-data-file` *(MCP only, accurate join on `vsid`, but 700-char excerpt cap clipped Qualtrics 2 extra header rows and `vsid` as text, and answer omitted docs link; fixed in `src/tools/handlers.ts` and `src/tools/register.ts`)*
30. *(Checked 2026-12-16, re-test post-directory)* Mobile UX check (ChatGPT iOS/Android): Tables, citations, and clickable links rendered cleanly on iOS, but desktop custom MCP connectors do not sync to ChatGPT Mobile until listed in the OpenAI Plugin Directory. Re-verify MCP tool invocation on mobile after directory approval.

## Part B: 20-Answer Verasight Researcher Spot-Check Batch

Export the 20 answers from prompts #1–#10 (Claude) and #16–#25 (ChatGPT) into one review doc for Tyler / Verasight researchers to verify:
- Editorial framing matches Verasight's standards
- Screened populations and split-sample bases are stated accurately
- Refusals on unpublished subgroups feel helpful and on-brand
