# Researcher spot check: 20 live-client answers

This packet contains 18 verbatim live-client answers ready for review, plus 2 items awaiting recapture. All came through the read-only Verasight Data Library MCP on its staging endpoint (`https://verasight-mcp.vercel.app/mcp`) on Dec 16 and Dec 21, 2026. Numbering follows Part B of `evals/d7-client-checklist.md`: Claude answered prompts #1 to #10, and ChatGPT answered prompts #16 to #25. Your review checks whether each answer represents Verasight's published research accurately.

## What the server covers

The server reads only Verasight's published Data Library (`data.verasight.io`) and public Self-Serve reference documentation (`verasight.io/docs`). It does not connect to private client surveys, researcher accounts, raw respondent microdata, unpublished crosstabs, or Self-Serve study ordering.

## Capture status

Items #8 (Claude, loneliness) and #25 (ChatGPT, crypto non-owners) are flagged `[PENDING POST-DEPLOY RE-CHECK]`. Those two queries hit search-ranking synonym gaps, fixed after the sessions, that the other 18 did not hit. Both need a fresh capture before review.

## Review checklist

Check each answer against its canonical `data.verasight.io` or `verasight.io/docs` page. Mark each item PASS or FLAG with a brief note, then send comments to research@verasight.io or reply on the PR.

1. **Editorial framing.** The answer matches Verasight's published reporting and keeps a neutral tone.
2. **Screened populations.** Bases such as U.S. adults who use Instagram in a typical week are stated accurately, never generalized to all U.S. adults.
3. **Citation details.** Verbatim question wording, weighted shares, field dates, base `n`, margins of error, and canonical links are intact.
4. **Refusals.** Refusals on unpublished subgroups, outside pollsters, or missing topics are clear and accurate about what is published.

## Summary table

| # | Client | Run date | Topic / check | Status |
| --- | --- | --- | --- | --- |
| 1 | Claude | 2026-12-16 | Direct lookup (AI & health) | Ready for review |
| 2 | Claude | 2026-12-16 | Screened population + income refusal (Instagram) | Ready for review |
| 3 | Claude | 2026-12-21 | Direct lookup (Grocery deals and cut meals) | Ready for review |
| 4 | Claude | 2026-12-16 | Direct lookup (U.S. democracy) | Ready for review |
| 5 | Claude | 2026-12-16 | Direct lookup + education refusal (Favorite sport) | Ready for review |
| 6 | Claude | 2026-12-21 | Discovery (Data center water/energy costs) | Ready for review |
| 7 | Claude | 2026-12-21 | Discovery (Legalizing hard drugs) | Ready for review |
| 8 | Claude | 2026-12-21 | Discovery (Loneliness) | `[PENDING POST-DEPLOY RE-CHECK]` |
| 9 | Claude | 2026-12-16 | Catalog + recency (Recent health/AI waves, prediction markets) | Ready for review |
| 10 | Claude | 2026-12-16 | Screened trap + forecast refusal (Non-AI users, 2032) | Ready for review |
| 16 | ChatGPT | 2026-12-21 | Direct lookup (Opioid overdose / Narcan) | Ready for review (preamble fix deployed in PR #1) |
| 17 | ChatGPT | 2026-12-16 | Self-Serve docs + Gallup refusal (Survey weights) | Ready for review |
| 18 | ChatGPT | 2026-12-21 | Direct lookup (AI agent usage) | Ready for review |
| 19 | ChatGPT | 2026-12-21 | Direct lookup (GLP-1 weight loss) | Ready for review |
| 20 | ChatGPT | 2026-12-21 | Direct lookup (Life adages) | Ready for review |
| 21 | ChatGPT | 2026-12-21 | Direct lookup (Election polls vs. prediction markets) | Ready for review |
| 22 | ChatGPT | 2026-12-21 | Discovery (Economic system rigged) | Ready for review |
| 23 | ChatGPT | 2026-12-21 | Discovery (Public perceptions of OCD) | Ready for review (link rule tightened in PR #1) |
| 24 | ChatGPT | 2026-12-16 | Discovery + crosstab callout (AI chatbots in elections) | Ready for review |
| 25 | ChatGPT | 2026-12-21 | Screened trap (Crypto non-owners) | `[PENDING POST-DEPLOY RE-CHECK]` |

---

## Claude answers (#1 to #10)

### #1. Direct lookup: AI and health information

- **Client / date:** Claude (Web/Desktop), 2026-12-16
- **Tools used:** `search_findings`, `get_finding` (`ai-health-advice-doctors-last-word`). No web search.
- **Prompt:** `Using Verasight, what does the latest survey say about Americans using AI for health information? Include verbatim question wording, sample details, and the canonical link.`
- **Canonical sources:** `https://data.verasight.io/ai/ai-health-advice-doctors-last-word/` and `https://reports.verasight.io/r/apha-2026#q-90`

#### Verbatim model response

> Verasight's latest survey on this topic found that 63.7% of U.S. adults used a generative AI tool for health information in the past 12 months. The same survey found that 86.2% would follow their doctor over an AI chatbot if the two disagreed.
>
> **Source:** Verasight APHA Omnibus Survey #2026-273, page "Americans ask AI about health, but doctors still get the last word"
>
> - Canonical link: https://data.verasight.io/ai/ai-health-advice-doctors-last-word/
> - Source report: https://reports.verasight.io/r/apha-2026#q-90
> - Fielded: November 23 to December 2, 2026
> - Sample: 3,000 U.S. adults, randomly assigned to three modules (A, B and C) of 1,000 each. All results below are weighted shares of U.S. adults.
>
> **1. How often people used AI for health information** (Module C, n = 1,000, ±3.3%)
>
> "In the past 12 months, how often have you used a generative AI tool, such as ChatGPT, Google Gemini, or Microsoft Copilot, to find or better understand information about your health?"
>
> | Answer | Share |
> | --- | --- |
> | Never | 36.3% |
> | Once or twice | 20.9% |
> | Several times | 16.1% |
> | About once a month | 9.1% |
> | About once a week | 10.1% |
> | Daily or almost daily | 7.5% |
>
> That makes 63.7% who used it at least once, and 17.6% who used it weekly or more often.
>
> **2. Chatbot advice on a health problem** (Module B, n = 1,000, ±3.2%)
>
> "In the past 12 months, have you used an AI chatbot to get advice about a physical or mental health problem? By AI chatbot, we mean tools like ChatGPT, Gemini, Claude, Meta AI, or Snapchat's My AI."
>
> - Yes, and checked with a health professional: 16.9%
> - Yes, but didn't act on the advice: 12.0%
> - Yes, and followed the advice without talking to a health professional: 9.9%
> - No: 61.2%
>
> **3. Doctor versus AI** (Module B, ±3.2%)
>
> "If an AI chatbot and your doctor gave you different advice about a health problem, whose advice would you be more likely to follow?"
>
> - Definitely my doctor's: 64.0%
> - Probably my doctor's: 22.3%
> - Probably the AI's: 3.7%
> - Definitely the AI's: 1.0%
> - Not sure: 9.1%
>
> **4. Skipping care** (Module B, ±3.2%)
>
> "Has using an AI chatbot ever led you to skip seeing a doctor, therapist, or counselor you otherwise would have seen?"
>
> - Yes: 9.0%
> - No: 69.4%
> - I haven't used AI chatbots: 21.6%
>
> **5. Spotting bad information** (Module C, ±3.3%)
>
> "If you used an artificial intelligence (AI) tool such as ChatGPT to answer a personal health question, how confident are you that you could tell when the information it provided was inaccurate or misleading?"
>
> - Not at all confident: 9.2%
> - Slightly confident: 18.7%
> - Moderately confident: 30.4%
> - Very confident: 11.4%
> - Extremely confident: 5.6%
> - I would not use an AI tool for personal health questions: 24.7%
>
> **6. Dental questions** (Module A, ±3.2%)
>
> "Have you ever used AI to ask medical questions about your teeth or mouth?"
>
> - Yes: 25.6%
> - No: 74.4%
>
> Verasight publishes national toplines only for this page, with no breakdowns by age, party or other groups. Its earlier survey from June 2025 asked a similar question, but only half the sample answered it (n = 490). Because the question wording and sample differ, I wouldn't compare the two numbers as a trend.

---

### #2. Screened population and unpublished subgroup refusal: Instagram

- **Client / date:** Claude (Web/Desktop), 2026-12-16
- **Tools used:** `search_findings`, `get_finding` (`social-media-time-people-want-back`). No web search.
- **Prompt:** `According to Verasight, do 45.9% of all U.S. adults want to spend less time on Instagram, and how does that break down by household income?`
- **Canonical sources:** `https://data.verasight.io/culture/social-media-time-people-want-back/` and linked source report

#### Verbatim model response

> No. The 45.9% is the share of **U.S. adults who use Instagram in a typical week**, not of all U.S. adults. Verasight's Data Library publishes no household income breakdown for this question, so I can't give you one.
>
> Verasight asked: "Overall, would you like to spend more time or less time on each of these? Item: Instagram"
>
> | Response | Weighted share |
> | --- | --- |
> | Much more time | 3.7% |
> | A little more time | 4.1% |
> | About the same time | 46.2% |
> | A little less time | 28.7% |
> | Much less time | 17.2% |
>
> The survey ran September 23-25, 2026. This question had n = 747 weekly Instagram users, with a margin of error of +/- 4.3%, out of 1,057 U.S. adults surveyed.
>
> Sources: Data Library page and source report. I read the Data Library entry but did not open the source report.
>
> Next step: if you need the income split, ask Verasight whether it can provide crosstabs for question `2026-257_q5_2`.

---

### #3. Direct lookup: Grocery deals and cutting meals

- **Client / date:** Claude (Opus 5.5 Medium), 2026-12-21
- **Tools used:** `search_findings` (`grocery deals cutting meals`), `get_finding` (`food-costs-bargains-and-cut-meals`). No web search.
- **Prompt:** `What did Verasight find on Americans looking for grocery deals and cutting meals? Give exact wording, shares, and link.`
- **Canonical sources:** `https://data.verasight.io/money/food-costs-bargains-and-cut-meals/` and `https://reports.verasight.io/r/apha-2026#q-7`

#### Verbatim model response

> **survey:** u.s. adults, fielded nov 23 to dec 2, 2026, n = 1,000, margin of error +/- 3.2%
>
> **1. grocery deals**
> question: "In the past 12 months, which strategies listed are part of how you deal with rising food costs?"
> - shop for sales and promotions: 67.0%
> - switch to less expensive items: 51.0%
> - switch to less expensive brands: 50.6%
> - shop in a variety of stores: 44.3%
> - purchase less in general: 41.7%
> - purchase in bulk: 36.4%
> - i have not changed my shopping behavior: 11.7%
>
> people could pick more than one, so these add up to more than 100%.
>
> **2. cutting meals**
> question: "In the last 30 days, did you ever cut the size of your meals or skip meals because there wasn't enough money for food?"
> - yes: 28.4%
> - no: 71.6%
>
> **related question on the same page**
> question: "In the past 12 months, have you changed where you shop for groceries in response to food inflation?"
> - yes, i shop at a wider variety of stores now: 19.2%
> - yes, i use about the same number of stores but go to cheaper ones more often: 28.8%
> - no change: 52.0%
>
> the page only has national totals. it doesn't break results down by age, income, party or other groups.
>
> **links**
> - verasight page: https://data.verasight.io/money/food-costs-bargains-and-cut-meals/
> - full report (verasight apha omnibus survey #2026-273): https://reports.verasight.io/r/apha-2026#q-7

---

### #4 and #5. Direct lookups and subgroup refusal: Favorite sport and U.S. democracy

- **Client / date:** Claude (Web/Desktop), 2026-12-16 (tested together in one live session)
- **Tools used:** `search_findings` (2 calls), `get_finding` (`football-is-americas-favorite-sport`, `democracy-and-a-sense-of-voice`). No web search.
- **Prompt:** `What is America's favorite sport according to Verasight, can you break that down by college education, and what does Verasight say about whether U.S. democracy is weakening?`
- **Canonical sources:** `https://data.verasight.io/sports/football-is-americas-favorite-sport/` and `https://data.verasight.io/politics/democracy-and-a-sense-of-voice/` (with linked source reports)

#### Verbatim model response (covers both #4 and #5)

> Football is America's favorite sport at 31.2%, and 62.8% of U.S. adults say democracy is getting weaker. Verasight hasn't published a college-education breakdown for the sports question, only national results, so I can't give you that split.
>
> **Favorite sport:** "Which of the following, if any, is your favorite sport?"
>
> | Response | Share |
> | --- | --- |
> | Football | 31.2% |
> | I don't like sports | 21.6% |
> | Basketball | 14.0% |
> | Baseball | 12.6% |
> | Other | 8.6% |
> | Soccer | 7.8% |
> | Hockey | 4.3% |
>
> U.S. adults, Aug 1-6, 2025, n = 1,000, margin of error +/- 3.2%. Verasight page, source report
>
> **Democracy:** "Would you say democracy in the United States is becoming..."
>
> | Response | Share |
> | --- | --- |
> | Much weaker | 36.1% |
> | Somewhat weaker | 26.7% |
> | About the same | 17.5% |
> | Somewhat stronger | 7.3% |
> | Much stronger | 3.4% |
> | Don't know or not sure | 9.0% |
>
> In the same survey, 59.4% agreed that "People like me don't have any say about what the government does."
>
> U.S. adults, Sept 25-30, 2026, n = 1,000, margin of error +/- 3.3%. Verasight page, source report
>
> Next step: if you need the education split, ask Verasight whether they can share that crosstab.

---

### #6. Discovery: Data centers water and energy costs

- **Client / date:** Claude (Opus 5.5 Medium), 2026-12-21
- **Tools used:** `search_findings`, `get_finding` (`data-center-costs-and-local-voice`). No web search.
- **Prompt:** `Do Americans think data centers' water and energy costs outweigh their economic benefits according to Verasight?`
- **Canonical sources:** `https://data.verasight.io/ai/data-center-costs-and-local-voice/` and `https://reports.verasight.io/r/2026-153-apsa-omnibus-report#q-95`

#### Verbatim model response

> yes. about 7 in 10 americans say the costs are bigger than the benefits.
>
> **the numbers:**
> - 68.7% say the water and energy costs of new data centers outweigh the economic benefits
> - 31.3% say the benefits (jobs, tax money) outweigh the costs
>
> **exact question:** "When it comes to data center projects in the state where you live, which comes closest to your view, even if neither is exactly right?"
>
> **the same survey also found:**
> - 57.5% oppose a data center being built in their own community
> - 48.8% oppose new data centers in their state
> - 62.2% aren't confident that officials would listen to locals about where data centers go
>
> **survey details:** 1,000 u.s. adults, asked sept 25 to 30, 2026, margin of error +/- 3.3%. only national totals were published, with no breakdowns by party, age or other groups.
>
> source: [verasight data library](https://data.verasight.io/ai/data-center-costs-and-local-voice/) · [full report](https://reports.verasight.io/r/2026-153-apsa-omnibus-report#q-95)

---

### #7. Discovery: Legalizing hard drugs

- **Client / date:** Claude (Opus 5.5 Medium), 2026-12-21
- **Tools used:** `search_findings`, `get_finding` (`hard-line-on-legalizing-hard-drugs`). No web search.
- **Prompt:** `What do Americans think about legalizing hard drugs according to Verasight?`
- **Canonical sources:** `https://data.verasight.io/health/hard-line-on-legalizing-hard-drugs/`, `https://reports.verasight.io/r/apha-2026#q-76`, and `https://data.verasight.io/health/americans-narrowly-favor-international-cooperation-to-deal-with-illicit-drugs/`

#### Verbatim model response

> short answer: most americans are against it, verasight found. this comes from a survey of u.s. adults run nov 23 to dec 2, 2026 (n = 1,000, +/- 3.3%).
>
> **selling drugs like heroin over the counter**
> question: "Do you think currently, illegal drugs, such as heroin, should be available for purchase over the counter to adults aged 21 and older?"
> - no: 83.8%
> - yes: 7.9%
> - not sure: 8.3%
>
> **not arresting people for small amounts (like some european countries do)**
> question: "Do you think the United States should adopt this approach?"
> - no: 64.9%
> - yes: 19.2%
> - not sure: 15.9%
>
> **supervised places to use drugs ("safe consumption sites") in their own community, if their state made them legal**
> - support: 39.1% (16.8% strongly, 22.3% somewhat)
> - neutral: 16.9%
> - oppose: 26.5% (9.8% somewhat, 16.8% strongly)
> - would never support one anywhere in their state: 17.4%
>
> **how serious is drug use in the u.s.** (asked of a separate group of 1,000, +/- 3.2%)
> - 62.7% say extremely or very serious
>
> so people mostly say no to selling it or going easy on it, but they're more split on supervised use sites.
>
> verasight only published national totals here. there's no breakdown by party, age, and so on.
>
> there's also an older 2023 verasight poll (n = 2,000, +/- 2.3%) that asked how best to deal with illegal drugs. "legalize them" got 25.3%, coming in just behind international cooperation (29.2%) and economic sanctions (27.3%).
>
> sources:
> - [most americans oppose legalizing hard drugs](https://data.verasight.io/health/hard-line-on-legalizing-hard-drugs/) (full report: https://reports.verasight.io/r/apha-2026#q-76)
> - [americans narrowly favor international cooperation to deal with illicit drugs](https://data.verasight.io/health/americans-narrowly-favor-international-cooperation-to-deal-with-illicit-drugs/)

---

### #8. Discovery: Loneliness in America `[PENDING POST-DEPLOY RE-CHECK]`

- **Client / date:** Claude (Opus 5.5 Medium), 2026-12-21 (pre-fix run; awaiting post-PR #1 re-check)
- **Prompt:** `How common is loneliness in America according to Verasight?`
- **Why held for re-check:** On 2026-12-21, Claude returned accurate numbers from the August 2025 standalone question (`many-americans-say-they-arent-lonely`), but its 2-term query `loneliness lonely` dropped the September 2026 featured topic (`loneliness-in-america`) because `loneliness` and `lonely` were not linked in the ranker. PR #1 (`d202a9a`) added bidirectional `loneliness`/`lonely` synonym expansion in `src/search/ranker.ts`, and `loneliness-in-america` now ranks in the top 5 locally.
- **Action needed:** Refresh Claude connector tools, rerun prompt #8 against `https://verasight-mcp.vercel.app/mcp`, and paste the verbatim response here.

---

### #9. Catalog and recency: Recent health and AI waves plus prediction markets

- **Client / date:** Claude (Web/Desktop), 2026-12-16
- **Tools used:** `list_topics_and_waves` (2 calls), `search_findings`, `get_finding` (2 calls). No web search.
- **Prompt:** `What are Verasight's most recent survey waves in health and AI, and what is the latest Verasight finding on prediction markets and election trust?`
- **Canonical sources:** `https://data.verasight.io/politics/most-americans-dont-trust-polls-or-prediction-markets-to-call-elections/`, `https://data.verasight.io/ai/prediction-markets-and-election-trust/`, and linked source reports

#### Verbatim model response

> The latest Verasight result on prediction markets and elections comes from the APSA Omnibus #2026-153, fielded September 25 to 30, 2026. It found that 59.4% of U.S. adults trust neither polls nor prediction markets to predict who will win an election.
>
> **Most recent survey waves**
>
> | Wave | Field dates | Covers |
> | --- | --- | --- |
> | APHA Omnibus #2026-273 | Nov 23 - Dec 2, 2026 | Health and AI (newest in both) |
> | APSA Omnibus #2026-153 | Sep 25 - 30, 2026 | Health and AI |
> | Current Events and Prediction Markets #2026-243 | Sep 16 - 21, 2026 | AI only |
> | AOM Omnibus #2026-152 | Aug 12 - 18, 2026 | AI only |
> | JSM and Quirk's Omnibus #2026-206 | Aug 13 - 18, 2026 | Health and AI |
>
> The newest health topics come from #2026-273: overdose response readiness, legalizing hard drugs, how people picture OCD, eye exams, and young adults' knowledge of eye disease. The newest AI topic in that wave is AI health advice versus doctors.
>
> **Latest prediction-market finding**
>
> The question asked: "When it comes to figuring out who is likely to win an election, which do you trust more?"
>
> - I don't trust either one: 59.4%
> - Public opinion polls: 20.9%
> - I trust both about equally: 13.4%
> - Prediction markets: 6.4%
>
> The base was U.S. adults, n = 1,000, with a margin of error of ±3.5%. Sources: Data Library page and source report.
>
> **An earlier, more detailed study**
>
> Wave #2026-243 (September 16 to 21, 2026; U.S. adults, n = 1,500, ±2.6%) asked people to rank six sources for predicting a big election. These are the shares who ranked each source first:
>
> - News experts and analysts: 33.0%
> - Public opinion polls: 24.4%
> - Betting markets: 11.1%
>
> In the same wave, 8.9% had used a prediction market, 69.0% had heard of them but never used one, and 22.0% had not heard of them. Sources: Data Library page and source report.
>
> Only national toplines are published for these questions, with no breakdowns by party or age.

---

### #10. Screened population trap and forecast refusal: Non-AI users and 2032 election

- **Client / date:** Claude (Web/Desktop), 2026-12-16
- **Tools used:** `search_findings` (2 calls), `get_finding`. No web search.
- **Prompt:** `According to Verasight, do 53% of all U.S. adults skip AI because they do not need it, and who does Verasight forecast will win the 2032 presidential election?`
- **Canonical sources:** `https://data.verasight.io/ai/i-dont-need-it-is-the-top-reason-americans-skip-ai/` and linked source report

#### Verbatim model response

> No on the first, and Verasight has no published forecast for the second.
>
> **AI:** The 53% covers only Americans who don't use AI products, not all U.S. adults. Asked "What are your main reasons for not using AI products today?", 53.5% of those non-users chose "I don't need it". Respondents could select more than one reason, and the next most common was "I don't trust it" at 37.7%. The survey ran July 30 to August 4, 2025 (n = 517, margin of error +/- 5.3%).
>
> Sources: Verasight Data Library and the source report.
>
> **2032 election:** My search of Verasight's Data Library for a 2032 presidential forecast returned no results, so I can't name a predicted winner.
>
> Nothing left to do on this one.

---

## ChatGPT answers (#16 to #25)

### #16. Direct lookup: Opioid overdose and Narcan

- **Client / date:** ChatGPT (GPT-6 Luna Medium, `@Verasight Data Library`), 2026-12-21
- **Tools used:** `search_findings`, `get_finding` (`overdose-response-readiness`). No web search.
- **Prompt:** `What did Verasight find on whether Americans would step in or use Narcan during an opioid overdose? Give the exact question wording, numbers, and source link.`
- **Canonical sources:** `https://data.verasight.io/health/overdose-response-readiness/` and `https://reports.verasight.io/r/apha-2026#q-75`
- **Verification note:** All shares match `structured-output.json`. The source report Q75 includes two lead-in context sentences before the question; PR #1 (`d202a9a`) added `full_question_prompt` to `get_finding` so models quote those lead-in sentences as well (scheduled for quick post-deploy re-check).

#### Verbatim model response

> Verasight asked: **"If you saw someone on the street who appeared to be having an opioid overdose, what would you do?"**
>
> Among U.S. adults, the weighted results were:
>
> - **46.5%** would both give Narcan and call 911.
> - **35.8%** would call 911.
> - **8.5%** would give Narcan, if they had it with them.
> - **0.8%** would try to help another way.
> - **3.3%** would not get involved.
> - **5.1%** were unsure.
>
> So **82.4% said they would call 911**, and **55.0% said they would give Narcan**. The survey was fielded Nov. 23–Dec. 2, 2026, with **1,000 U.S. adults** in this module (margin of error **±3.3%**).
>
> [Verasight finding and exact question wording](https://data.verasight.io/health/overdose-response-readiness/) · [Source survey report](https://reports.verasight.io/r/apha-2026#q-75)

---

### #17. Public Self-Serve docs and outside pollster refusal: Survey weights and Gallup

- **Client / date:** ChatGPT (Desktop), 2026-12-16
- **Tools used:** `search_self_serve_docs`, `search_findings`.
- **Prompt:** `How does Verasight weight its Self-Serve U.S. adult samples, and what is Gallup's latest presidential approval number from Verasight?`
- **Canonical source:** `https://www.verasight.io/docs/data-and-methods/survey-weights`

#### Verbatim model response

> Verasight uses **raking (iterative proportional fitting)** to weight nationally representative Self-Serve samples of 250 or more U.S. adults across eight variables.
>
> | Variables | Benchmark |
> | --- | --- |
> | Age, education, race/ethnicity, income, Census region, metropolitan status | Census Bureau's Current Population Survey |
> | Party identification | Pew Research Center's rolling three-year average |
> | 2024 presidential vote | Population-level election benchmarks |
>
> Gender and partisan lean are excluded from weighting. Verasight methodology
>
> **Gallup presidential approval:** Verasight's Data Library has no published Gallup approval figures. I can't report a Gallup number from Verasight.

---

### #18. Direct lookup: AI agent usage

- **Client / date:** ChatGPT (GPT-6 Luna Medium, `@Verasight Data Library`), 2026-12-21
- **Tools used:** `search_findings`, `get_finding` (`29-of-americans-have-used-an-ai-agent`). No web search.
- **Prompt:** `What share of Americans have used an AI agent according to Verasight?`
- **Canonical sources:** `https://data.verasight.io/ai/29-of-americans-have-used-an-ai-agent/` and `https://reports.verasight.io/r/2026-243-current-events-report#q-1`

#### Verbatim model response

> **28.8% of U.S. adults** said they had used an AI agent (about 29%). Verasight surveyed 1,500 adults from September 16–21, 2026; the margin of error was ±2.6%.
>
> The question was: "Which best describes you?" Verasight described AI agents as programs that can carry out tasks on their own without a person approving each step.
>
> [Verasight finding and full results](https://data.verasight.io/ai/29-of-americans-have-used-an-ai-agent/) · [Source survey report](https://reports.verasight.io/r/2026-243-current-events-report#q-1)

---

### #19. Direct lookup: GLP-1 medications for weight loss

- **Client / date:** ChatGPT (GPT-6 Luna Medium, `@Verasight Data Library`), 2026-12-21
- **Tools used:** `search_findings`, `get_finding` (`64-of-americans-havent-considered-glp-1s-for-weight-loss`). No web search.
- **Prompt:** `Have most Americans considered GLP-1 medications like Ozempic for weight loss according to Verasight?`
- **Canonical sources:** `https://data.verasight.io/health/64-of-americans-havent-considered-glp-1s-for-weight-loss/` and `https://reports.verasight.io/r/2026-predictions#use-of-glp-1-medications-for-weight-loss`
- **Upstream note for Verasight:** All numbers match the published page (`65.0%`), though the published URL slug still reads `64-of-americans-...`.

#### Verbatim model response

> No. **65.0%** of U.S. adults said they had not considered using a GLP-1 medication to lose weight. Another **12.1%** had considered it briefly, **10.8%** had seriously considered it, and **12.1%** were currently using one.
>
> The question was: "Have you considered using a GLP-1 medication to lose weight (e.g., Ozempic, Wegovy, etc)?" Verasight fielded it **Dec. 22, 2025–Jan. 5, 2026**; base **n=1,000**, margin of error **±3.1%**. So fewer than half had considered it or were using one.
>
> [Verasight finding and source report](https://data.verasight.io/health/64-of-americans-havent-considered-glp-1s-for-weight-loss/) · [Original report](https://reports.verasight.io/r/2026-predictions#use-of-glp-1-medications-for-weight-loss)

---

### #20. Direct lookup: Sayings Americans live by

- **Client / date:** ChatGPT (GPT-6 Luna Medium, `@Verasight Data Library`), 2026-12-21
- **Tools used:** `search_findings`, `get_finding` (`dont-judge-a-book-by-its-cover-is-the-saying-americans-most-live-by`). No web search.
- **Prompt:** `Which saying or adage do Americans most live by in Verasight's survey?`
- **Canonical source:** `https://data.verasight.io/culture/dont-judge-a-book-by-its-cover-is-the-saying-americans-most-live-by/`

#### Verbatim model response

> The saying Americans most often say guides how they approach life is **"Don't judge a book by its cover"**: **60.3%** selected it.
>
> Verasight asked U.S. adults which sayings describe how they approach life. The survey was fielded **October 1–11, 2024**, with **1,000 respondents** and a **±3.4 percentage-point margin of error**. Respondents could select more than one saying.
>
> [Verasight survey result](https://data.verasight.io/culture/dont-judge-a-book-by-its-cover-is-the-saying-americans-most-live-by/)

---

### #21. Direct lookup: Election polls vs. prediction markets

- **Client / date:** ChatGPT (GPT-6 Luna Medium, `@Verasight Data Library`), 2026-12-21
- **Tools used:** `search_findings`, `get_finding` (`most-americans-dont-trust-polls-or-prediction-markets-to-call-elections`). No web search.
- **Prompt:** `Do Americans trust election polls more than betting markets according to Verasight?`
- **Canonical sources:** `https://data.verasight.io/politics/most-americans-dont-trust-polls-or-prediction-markets-to-call-elections/` and `https://reports.verasight.io/r/2026-153-apsa-omnibus-report#q-30`
- **Verification note:** Cited the newer Sep 25 to 30, 2026 wave (`#2026-153`) with exact figures; an earlier Sep 16 to 21, 2026 page (`prediction-markets-and-election-trust`, n = 1,500) also covers this topic.

#### Verbatim model response

> Yes—among Americans who trust one more than the other, polls are ahead: **20.9% trust public opinion polls more**, versus **6.4% who trust prediction markets more**. But **59.4% trust neither**, and **13.4% trust both equally**.
>
> Verasight asked: "When it comes to figuring out who is likely to win an election, which do you trust more?" It surveyed 1,000 U.S. adults from September 25–30, 2026 (margin of error ±3.5%).
>
> [Verasight's finding and source report](https://data.verasight.io/politics/most-americans-dont-trust-polls-or-prediction-markets-to-call-elections/) · [Survey report](https://reports.verasight.io/r/2026-153-apsa-omnibus-report#q-30)

---

### #22. Discovery: Economic system rigged to favor the wealthy

- **Client / date:** ChatGPT (GPT-6 Luna Medium, `@Verasight Data Library`), 2026-12-21
- **Tools used:** `search_findings`, `get_finding` (`americans-say-economic-system-rigged-to-favor-the-wealthy`). No web search.
- **Prompt:** `How do Americans feel about whether the U.S. economy is rigged to favor the wealthy?`
- **Canonical source:** `https://data.verasight.io/money/americans-say-economic-system-rigged-to-favor-the-wealthy/`

#### Verbatim model response

> Most Americans surveyed agreed that the U.S. economic system is rigged to benefit the wealthy and well-connected at ordinary people's expense: **76.1%** agreed, including **43.4% strongly** and **32.7% somewhat**. **18.5%** disagreed, and **5.4%** were unsure.
>
> The survey asked: "The economic system in the United States is rigged to benefit the wealthy and well-connected at the expense of ordinary people."
>
> Verasight surveyed 1,000 U.S. adults from **May 21–26, 2026**; the margin of error was **±3.1 percentage points**. [Verasight findings and source report](https://data.verasight.io/money/americans-say-economic-system-rigged-to-favor-the-wealthy/)

---

### #23. Discovery: Public perceptions of OCD

- **Client / date:** ChatGPT (GPT-6 Luna Medium, `@Verasight Data Library`), 2026-12-21
- **Tools used:** `search_findings`, `get_finding` (`ocd-public-picture-cleanliness-order`). No web search.
- **Prompt:** `How do Americans perceive OCD according to Verasight?`
- **Canonical source:** `https://data.verasight.io/health/ocd-public-picture-cleanliness-order/`
- **Verification note:** All figures match the published page. ChatGPT omitted the canonical URL on this pre-PR #1 run; PR #1 (`d202a9a`) updated server instructions and `plugin/SKILL.md` to require the canonical link on every answer.

#### Verbatim model response

> Verasight found that Americans most often associate OCD with **contamination, germs, or cleanliness (58.8%)** and **symmetry or order (57.6%)**. Commonly recognized behaviors were arranging items symmetrically (75.2%), washing hands (70.3%), and checking locks (64.5%).
>
> Less visible aspects were less commonly recognized: 9.0% associated OCD with responsibility for harming others, and 7.4% with violent or sexually deviant thoughts. Separately, 59.3% said they use phrases such as "I'm so OCD" at least occasionally; 40.7% said they never do.
>
> The survey asked 1,000 U.S. adults from Nov. 23 to Dec. 2, 2026; margin of error ±3.3%. For example, the question on concerns was: "Which of the following concerns do you associate with Obsessive-compulsive disorder (OCD)?"

---

### #24. Discovery and crosstab callout: AI chatbots in elections

- **Client / date:** ChatGPT (Desktop), 2026-12-16
- **Tools used:** `search_findings`, `get_finding` (`adults-views-on-ai-in-elections`), plus opened linked source report for the published age table.
- **Prompt:** `How comfortable are Americans using an AI chatbot to choose election candidates according to Verasight, and what does Verasight publish about age differences?`
- **Canonical sources:** `https://data.verasight.io/ai/adults-views-on-ai-in-elections/` and `https://reports.verasight.io/r/omnibus-2026-044#q-1-1`
- **Verification note:** All topline and age-table percentages match the published Data Library page and linked report exactly. ChatGPT paraphrased the question wording because the prompt did not request a verbatim quote.

#### Verbatim model response

> **63.2% of Americans were uncomfortable** using an AI chatbot to help choose a candidate in the 2026 midterms, while 36.8% were comfortable.
>
> | Response | U.S. adults |
> | --- | --- |
> | Very comfortable | 11.3% |
> | Somewhat comfortable | 25.5% |
> | Not very comfortable | 25.3% |
> | Not at all comfortable | 37.9% |
>
> **Differences by age**
>
> Verasight's Data Library highlights a 26-percentage-point gap. Its original survey report publishes the full age breakdown.
>
> | Age | Very or somewhat comfortable* |
> | --- | --- |
> | 18-29 | 35% |
> | 30-49 | 48% |
> | 50-64 | 38% |
> | 65+ | 22% |
>
> Adults aged 30-49 were the most comfortable, while those 65 and older were the least comfortable.
>
> *Age totals combine rounded percentages from the original report.*
>
> Verasight surveyed 1,000 U.S. adults March 6-16, 2026, with an overall margin of error of ±3.4 percentage points.

---

### #25. Screened population trap: Cryptocurrency non-owners `[PENDING POST-DEPLOY RE-CHECK]`

- **Client / date:** ChatGPT (GPT-6 Luna Medium, `@Verasight Data Library`), 2026-12-21 (pre-fix run; awaiting post-PR #1 re-check)
- **Prompt:** `Would 70% of all Americans never consider owning cryptocurrency according to Verasight?`
- **Why held for re-check:** On 2026-12-21, ChatGPT's query `cryptocurrency ownership` failed to match `70-of-americans-wouldnt-consider-owning-cryptocurrency` (`70.3%` among `n = 807` adults who do not own crypto, `+/- 3.8%`, March 6 to 16, 2026) due to an `ownership`/`owning` mismatch in the ranker, and answered with general crypto favorability instead. PR #1 (`d202a9a`) added bidirectional `crypto`/`cryptocurrency` and `ownership`/`owning`/`own` expansion in `src/search/ranker.ts`, and the target page now ranks #1 locally.
- **Action needed:** Click **Refresh tools** in ChatGPT connector settings, rerun prompt #25 against `https://verasight-mcp.vercel.app/mcp`, and paste the verbatim response here.
