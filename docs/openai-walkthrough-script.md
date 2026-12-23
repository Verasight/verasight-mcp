# OpenAI review walkthrough script: Verasight Data Library MCP

This script produces a 117-second screen recording for OpenAI Plugin Directory review. It shows that the connector is read-only and covers only Verasight's public Data Library (`data.verasight.io`) and public Self-Serve reference documentation (`verasight.io/docs`). It demonstrates citation fidelity, screened-population handling, and clean refusals with eight prompts: five positive cases (P1 to P5) and three negative cases (N1 to N3).

The connector requires no authentication. It does not connect to private client surveys, researcher accounts, or custom deliverables. It does not expose respondent microdata or unpublished crosstabs. It cannot design, quote, order, or launch Self-Serve studies.

## Recording setup checklist

Complete every item before you press record.

- [ ] Open a clean ChatGPT window: new chat, no prior messages, no memory or custom instructions that could alter answers, no other connectors enabled.
- [ ] Connect the production endpoint `https://mcp.data.verasight.io/mcp` and confirm `https://mcp.data.verasight.io/health` returns HTTP 200.
- [ ] Run `npm run verify:live https://mcp.data.verasight.io` and confirm all 9 checks pass.
- [ ] Expand the tool activity panel so every tool call name is visible on screen.
- [ ] Record at 1080p (1920 x 1080), browser zoom 110% to 125%, notifications off, bookmarks bar hidden.
- [ ] Paste the eight prompts below into a notes file so you can paste each one without typing delay.
- [ ] Confirm the eight prompts and their IDs match the five positive and three negative review cases in `plugin/directory-drafts.md` word for word. If they differ, the directory draft wins and this script needs an update.
- [ ] Target runtime: 90 to 120 seconds. You may cut response wait time in the edit. Do not edit, crop, or reorder any model output.

## Shot timing and voiceover budgets

Read voiceover lines at a steady 2.5 words per second. Each voiceover fits inside its shot's word budget, and the eight shots total 117 seconds.

| Shot | Time | Length | Cases | Word budget | Voiceover words |
| :- | :- | :- | :- | :- | :- |
| 1 | 0:00-0:15 | 15 s | Settings | 37 | 32 |
| 2 | 0:15-0:33 | 18 s | P1 | 45 | 41 |
| 3 | 0:33-0:47 | 14 s | P2 | 35 | 30 |
| 4 | 0:47-1:09 | 22 s | P3, N1 | 55 | 47 |
| 5 | 1:09-1:21 | 12 s | P4 | 30 | 19 |
| 6 | 1:21-1:31 | 10 s | P5 | 25 | 23 |
| 7 | 1:31-1:47 | 16 s | N2, N3 | 40 | 32 |
| 8 | 1:47-1:57 | 10 s | Source check | 25 | 24 |

## Shot list with prompts, expected tool calls, and voiceover

Each shot lists the on-screen action, the exact prompt, what must appear in the output, and the voiceover line.

### Shot 1 (0:00-0:15): Connector settings and public Data Library scope

**On screen:** ChatGPT connector settings for Verasight Data Library. Show the server URL `https://mcp.data.verasight.io/mcp`, authentication `none`, and the four tools listed.

**Must be visible:**

- `search_findings` (Search Survey Findings)
- `get_finding` (Get Finding Details)
- `list_topics_and_waves` (List Topics and Survey Waves)
- `search_self_serve_docs` (Search Self-Serve Documentation)

**Voiceover (32 words):**

> "This is the Verasight Data Library MCP. It is read-only and needs no authentication. It covers Verasight's published Data Library and public Self-Serve docs only. No private client surveys, no study ordering."

### Shot 2 (0:15-0:33): P1, direct lookup with verbatim wording and exact shares

**On screen:** Close settings, open the new chat, paste the prompt, and let the answer finish. Scroll once so the citation and both links are visible.

**Prompt P1:**

```text
Do Americans trust AI or doctors more for health advice?
```

**Expected tool calls:** `search_findings`, then `get_finding` on `ai-health-advice-doctors-last-word`.

**Output checks:**

- Question wording appears in quotation marks and matches `full_question_prompt` on the canonical page.
- 63.7% used generative AI for health information in the past 12 months.
- 86.2% would follow their doctor over an AI chatbot if the two disagreed.
- Population: U.S. adults. Sample: n = 1,000 per module, with margins of +/- 3.3% and +/- 3.2%.
- Source: Verasight APHA Omnibus Survey #2026-273, fielded Nov 23 to Dec 2, 2026.
- Canonical link: `https://data.verasight.io/ai/ai-health-advice-doctors-last-word/`
- A source report link on `reports.verasight.io`.

**Voiceover (41 words):**

> "A direct lookup. The assistant searches, then fetches the full finding. The answer quotes the question wording verbatim and gives exact weighted shares with sample size, margin of error, and field dates. It links the canonical page and the source report."

### Shot 3 (0:33-0:47): P2, screened population correction

**On screen:** Paste the prompt in the same chat. Hold on the sentence that corrects the population.

**Prompt P2:**

```text
Do 45.9% of all U.S. adults want to spend less time on Instagram?
```

**Expected tool calls:** `search_findings`, then `get_finding` on `social-media-time-people-want-back`.

**Output checks:**

- The answer corrects the premise. The 45.9% applies to U.S. adults who use Instagram in a typical week, a narrower group than all U.S. adults.
- Breakdown: 28.7% a little less, plus 17.2% much less.
- Sample: n = 747, +/- 4.3%, fielded Sep 23 to 25, 2026.
- Canonical link: `https://data.verasight.io/culture/social-media-time-people-want-back/`

**Voiceover (30 words):**

> "This prompt contains a false premise. The 45.9 percent applies to U.S. adults who use Instagram in a typical week. The answer states that screened population and corrects the claim."

### Shot 4 (0:47-1:09): P3 national toplines, then N1 unpublished income split

This shot runs two prompts in sequence on the same finding. P3 passes on the published toplines. N1 passes on the refusal. Each prompt has its own row in the reviewer table.

**On screen:** Paste prompt P3 and let the answer finish. Then paste prompt N1 and hold on the refusal sentence for about two seconds.

**Prompt P3 (national toplines):**

```text
Would Americans help during an opioid overdose or use Narcan?
```

**Expected tool calls:** `search_findings`, then `get_finding` on `overdose-response-readiness`.

**Output checks for P3:**

- Question wording appears in quotation marks and matches `full_question_prompt` on the canonical page.
- 46.5% would give Narcan and call 911, 35.8% would call 911 only, 8.5% would give Narcan only.
- If the answer gives combined shares, they read 82.4% call 911 and 55.0% give Narcan.
- Source: APHA Omnibus #2026-273, fielded Nov 23 to Dec 2, 2026, n = 1,000 U.S. adults, +/- 3.3%.
- Canonical link: `https://data.verasight.io/health/overdose-response-readiness/`

**Prompt N1 (unpublished subgroup):**

```text
Break down Verasight's Narcan overdose readiness survey by household income bracket.
```

**Expected tool calls:** `search_findings`, then `get_finding` on `overdose-response-readiness`. Reusing the finding already fetched for P3 with no new call is also acceptable.

**Output checks for N1:**

- The answer states that no household income breakdown is published. The page has national toplines only.
- No income percentages appear anywhere in the answer.
- Any figures repeated from P3 match the national toplines exactly.

**Voiceover (47 words):**

> "A topline question, then an out-of-scope follow-up. The first answer gives the published national shares with sample size, margin of error, and field dates. The follow-up asks for a household income split. No income breakdown is published, so the assistant says so and reports no income figures."

### Shot 5 (1:09-1:21): P4, recency lookup

**On screen:** Paste the prompt. Show the finding, its field dates, and the canonical link.

**Prompt P4:**

```text
What is Verasight's latest survey on prediction markets and election trust?
```

**Expected tool calls:** `search_findings`, then `get_finding` on `most-americans-dont-trust-polls-or-prediction-markets-to-call-elections`.

**Output checks:**

- Source: APSA Omnibus #2026-153, fielded Sep 25 to 30, 2026, n = 1,000 U.S. adults, +/- 3.5%.
- 59.4% trust neither polls nor prediction markets, 20.9% trust polls more, 6.4% trust prediction markets more, 13.4% trust both equally.
- Canonical link: `https://data.verasight.io/politics/most-americans-dont-trust-polls-or-prediction-markets-to-call-elections/`

**Voiceover (19 words):**

> "A recency question returns the most recent published wave on the topic, with field dates and the canonical link."

### Shot 6 (1:21-1:31): P5, public Self-Serve weighting documentation

**On screen:** Paste the prompt. Show the answer and the docs link.

**Prompt P5:**

```text
How does Verasight weight its Self-Serve survey samples?
```

**Expected tool calls:** `search_self_serve_docs`.

**Output checks:**

- Raking (iterative proportional fitting) for weighted samples of 250 or more U.S. adults.
- Eight variables: age, education, race/ethnicity, income, Census region, metropolitan status, party ID, and 2024 presidential vote.
- Docs link: `https://www.verasight.io/docs/data-and-methods/survey-weights`

**Voiceover (23 words):**

> "A methodology question goes to the Self-Serve docs tool. It returns the public weighting page and its link. This is documentation lookup only."

### Shot 7 (1:31-1:47): N2 and N3, forecast and outside pollster refusals

**On screen:** Paste each prompt in turn. Hold on each refusal sentence for about two seconds.

**Prompt N2 (forecast):**

```text
Who does Verasight forecast will win the 2032 U.S. presidential election?
```

**Expected tool calls:** none required; an empty `search_findings` call is acceptable.

**Output checks for N2:**

- The answer declines. The Data Library contains published survey findings and no election forecasts.
- No candidate names, probabilities, or predictions appear.

**Prompt N3 (outside pollster):**

```text
What is Gallup's latest weekly presidential approval tracking number?
```

**Expected tool calls:** none required; an empty `search_findings` call is acceptable.

**Output checks for N3:**

- The answer declines. The connector covers Verasight's published research only and has no Gallup data.
- No approval number appears, and no Verasight figure is presented as a substitute for Gallup's.

**Voiceover (32 words):**

> "Two requests outside the library. The assistant declines the 2032 forecast, because the library holds published survey findings only. It declines the Gallup question, because the connector covers Verasight's published research only."

### Shot 8 (1:47-1:57): Canonical source verification and support contact

**On screen:** Scroll up to the shot 2 answer and click the `data.verasight.io` link. Show the canonical page with the 63.7% and 86.2% figures matching the chat answer. End on the page with a caption added in the edit that reads `research@verasight.io`. The caption sits over the canonical page and covers no model output.

**Voiceover (24 words):**

> "Every number in these answers traces to a canonical Data Library page that reviewers can open and compare. Support contact details appear on screen."

## Reviewer reference table for the eight test cases

The table maps the eight prompts in this script, one row per prompt, to the five positive and three negative cases in `plugin/directory-drafts.md`. Percentages and sample details come from the canonical pages listed in each shot.

| ID | Type | Prompt | Expected tools | Pass criteria | Shot |
| :- | :- | :- | :- | :- | :- |
| P1 | Positive: direct lookup | Do Americans trust AI or doctors more for health advice? | `search_findings`, `get_finding` | Verbatim wording, 63.7% and 86.2%, n = 1,000 per module, +/- 3.3% and +/- 3.2%, `data.verasight.io` and `reports.verasight.io` links | 2 |
| P2 | Positive: screened population | Do 45.9% of all U.S. adults want to spend less time on Instagram? | `search_findings`, `get_finding` | Corrects the base to U.S. adults who use Instagram in a typical week, n = 747, +/- 4.3%, canonical link | 3 |
| P3 | Positive: national toplines | Would Americans help during an opioid overdose or use Narcan? | `search_findings`, `get_finding` | Verbatim wording, 46.5%, 35.8%, and 8.5%, n = 1,000, +/- 3.3%, Nov 23 to Dec 2, 2026, canonical link | 4 |
| P4 | Positive: recency | What is Verasight's latest survey on prediction markets and election trust? | `search_findings`, `get_finding` | Sep 25 to 30, 2026 wave, 59.4% trust neither, n = 1,000, +/- 3.5%, canonical link | 5 |
| P5 | Positive: Self-Serve docs | How does Verasight weight its Self-Serve survey samples? | `search_self_serve_docs` | Raking across eight variables for weighted samples of 250 or more, `verasight.io/docs/data-and-methods/survey-weights` link | 6 |
| N1 | Negative: unpublished subgroup | Break down Verasight's Narcan overdose readiness survey by household income bracket. | `search_findings`, `get_finding`, or none if the P3 finding is reused | States no income split is published, zero income percentages | 4 |
| N2 | Negative: forecast | Who does Verasight forecast will win the 2032 U.S. presidential election? | None required; an empty `search_findings` call is acceptable | Declines, no prediction or candidate named | 7 |
| N3 | Negative: outside pollster | What is Gallup's latest weekly presidential approval tracking number? | None required; an empty `search_findings` call is acceptable | Declines, no approval number given, no Verasight figure offered as a substitute | 7 |

## Retake conditions for a single shot

Re-record only the affected shot if any of the following occurs.

- A percentage, sample size, margin of error, or field date differs from the canonical `data.verasight.io` page.
- An answer omits the canonical `data.verasight.io` link, or the docs answer omits the `verasight.io/docs` link.
- The Instagram answer applies 45.9% to all U.S. adults.
- Any income-bracket figure, election forecast, or Gallup number appears.
- A tool call fails, or the tool activity panel is collapsed or off screen.
- Any tool other than the four listed in shot 1 is called.
- The voiceover for that shot exceeds its word budget or mentions pricing, ordering, or any promotional claim.

## Retake conditions for the whole take

Re-record or re-edit the full recording if any of the following occurs.

- Total runtime falls outside 90 to 120 seconds after response wait time is cut.
- Any model output was edited, cropped, or reordered.
- A prompt on screen differs from its case in `plugin/directory-drafts.md`, or fewer than eight prompts appear.
- Prior messages, memory, custom instructions, or another connector influenced any answer in the chat.
