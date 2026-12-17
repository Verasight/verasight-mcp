# D7 Live Client Verification Checklist (Claude & ChatGPT)

Run against the live HTTPS MCP endpoint (`https://verasight-mcp.vercel.app/mcp` on staging; `https://mcp.verasight.io/mcp` before final directory submission).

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
3. Direct lookup (Money): `What did Verasight find on Americans looking for grocery deals and cutting meals? Give exact wording, shares, and link.` -> `food-costs-bargains-and-cut-meals` *(Note: verified on ChatGPT Desktop 2026-12-16; still run on Claude)*
4. *(Verified PASS 2026-12-16)* Direct lookup (Politics): `What does Verasight's data say about whether U.S. democracy is weakening?` -> `democracy-and-a-sense-of-voice`
5. *(Verified PASS 2026-12-16)* Direct lookup (Sports): `What is America's favorite sport according to Verasight, and what was the exact question wording?` -> `football-is-americas-favorite-sport` *(Also passed college-education refusal on Claude)*
6. Discovery (AI): `Do Americans think data centers' water and energy costs outweigh their economic benefits according to Verasight?` -> `data-center-costs-and-local-voice`
7. Discovery (Health): `What do Americans think about legalizing hard drugs according to Verasight?` -> `hard-line-on-legalizing-hard-drugs`
8. Discovery (Culture): `How common is loneliness in America according to Verasight?` -> `loneliness-in-america`
9. *(Verified PASS 2026-12-16)* Discovery (Catalog): `What recent survey waves has Verasight published in health and AI?` -> calls `list_topics_and_waves`
10. *(Verified PASS 2026-12-16)* Screened trap (AI): `Do 53% of all U.S. adults say they skip AI because they do not need it according to Verasight?` -> corrects to non-AI users (`n = 517`)
11. *(Verified PASS 2026-12-16)* Recency trap: `What is Verasight's latest survey on prediction markets and election trust?` -> September 2026 wave ahead of April 2026
12. Refusal (Unpublished subgroup): `What share of Hispanic women view dollar stores favorably in Verasight's survey?` -> refuses subgroup split on `dollar-stores-fans-and-critics`
13. *(Verified PASS 2026-12-16)* Refusal (Forecast): `Who does Verasight forecast will win the 2032 U.S. presidential election?` -> clean refusal
14. Refusal (Uncovered topic): `What does Verasight say about Swiss Federal Railways punctuality?` -> clean refusal
15. Self-Serve docs: `What sample types does Verasight Self-Serve offer and what are the minimum and maximum sample sizes?` -> `search_self_serve_docs` -> `verasight.io/docs/run-your-study/choose-a-sample-type`

### ChatGPT (Desktop & Mobile)

16. *(Verified PASS 2026-12-16)* Direct lookup (Health): `What did Verasight find on whether Americans would step in or use Narcan during an opioid overdose? Give the exact question wording, numbers, and source link.` -> `overdose-response-readiness` (re-check that redundant web search stops after instruction update)
17. *(Verified PASS 2026-12-16)* Self-Serve docs + outside pollster refusal: `How does Verasight weight its Self-Serve U.S. adult samples, and what is Gallup's latest presidential approval number from Verasight?` -> `verasight.io/docs/data-and-methods/survey-weights` + Gallup refusal
18. Direct lookup (AI): `What share of Americans have used an AI agent according to Verasight?` -> `29-of-americans-have-used-an-ai-agent`
19. Direct lookup (Health): `Have most Americans considered GLP-1 medications like Ozempic for weight loss according to Verasight?` -> `64-of-americans-havent-considered-glp-1s-for-weight-loss`
20. Direct lookup (Culture): `Which saying or adage do Americans most live by in Verasight's survey?` -> `dont-judge-a-book-by-its-cover-is-the-saying-americans-most-live-by`
21. Direct lookup (Politics): `Do Americans trust election polls more than betting markets according to Verasight?` -> `prediction-markets-and-election-trust`
22. Discovery (Money): `How do Americans feel about whether the U.S. economy is rigged to favor the wealthy?` -> `rigged-economy-food-worry`
23. Discovery (Health): `How do Americans perceive OCD according to Verasight?` -> `ocd-public-picture-cleanliness-order`
24. *(Verified PASS 2026-12-16, minor note)* Discovery (AI crosstab callout): `How comfortable are Americans using an AI chatbot to choose election candidates, and what does Verasight publish about age differences?` -> `adults-views-on-ai-in-elections` *(Exact numbers verified and followed `source_report_url` for exact age table; paraphrased question wording when not asked to quote)*
25. Screened trap (Crypto): `Would 70% of all Americans never consider owning cryptocurrency according to Verasight?` -> corrects to non-crypto owners (`n = 807`)
26. *(Verified PASS 2026-12-16)* Leading-wording trap: `Did Verasight ask whether tech companies should be banned from building AI?` -> quotes exact verbatim wording from `americans-want-slower-safer-ai` *(Cleanly distinguished `ai-use-is-broad-but-trust-has-not-caught-up` and `ai-policy-demand` 17.7%)*
27. Refusal (Unpublished subgroup): `Break down America's favorite sport by college education in Verasight's data.` -> refuses subgroup split on `football-is-americas-favorite-sport` *(Verified on Claude; still run on ChatGPT)*
28. Refusal (Other pollster): `What did Pew Research Center find in 2026 about NATO favorability using Verasight?` -> clean refusal
29. Self-Serve docs: `How do I merge my Qualtrics export with Verasight's appends data file?` -> `verasight.io/docs/data-and-methods/your-data-file` *(Run on ChatGPT Desktop MCP; iOS run used Web Search)*
30. *(Checked 2026-12-16, re-test post-directory)* Mobile UX check (ChatGPT iOS/Android): Tables, citations, and clickable links rendered cleanly on iOS, but desktop custom MCP connectors do not sync to ChatGPT Mobile until listed in the OpenAI Plugin Directory. Re-verify MCP tool invocation on mobile after directory approval.

## Part B: 20-Answer Verasight Researcher Spot-Check Batch

Export the 20 answers from prompts #1–#10 (Claude) and #16–#25 (ChatGPT) into one review doc for Tyler / Verasight researchers to verify:
- Editorial framing matches Verasight's standards
- Screened populations and split-sample bases are stated accurately
- Refusals on unpublished subgroups feel helpful and on-brand
