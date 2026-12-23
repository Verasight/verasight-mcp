# Connect the Verasight Data Library MCP to Claude, ChatGPT, and Cursor

The Verasight Data Library MCP is a read-only connector to Verasight's public research: published findings on `data.verasight.io` and public Self-Serve reference docs on `verasight.io/docs`. It needs no API key and no account. It does not connect to private client surveys, researcher accounts, raw respondent microdata, unpublished crosstabs, or Self-Serve study ordering.

Once connected, your AI client can find and cite source-linked U.S. public opinion with exact question wording, topline estimates, field dates, methodology, and original reports.

## Endpoint and authentication

- MCP URL: `https://mcp.data.verasight.io/mcp`
- Health check: `https://mcp.data.verasight.io/health`
- Transport: Streamable HTTP, stateless.
- Authentication: `type: "none"`. There is no API key and no OAuth step.
- Access: read-only. All four tools only read published content.

If a connection fails, open the health check URL in a browser to confirm the server is reachable.

> **Pre-launch staging note:** Until `https://mcp.data.verasight.io/mcp` is live, use the staging URL `https://verasight-mcp.vercel.app/mcp` (health check: `https://verasight-mcp.vercel.app/health`) wherever the production URL appears in this guide.

## Connect in Claude (web and desktop)

### From the connector directory (once the listing is live)

1. Open Claude's connector settings.
2. Search the directory for **Verasight Data Library**.
3. Connect it. No sign-in is required.

### As a custom connector

1. Open Claude's connector settings.
2. Choose the option to add a custom connector.
3. Enter the name `Verasight Data Library`.
4. Enter the MCP URL: `https://mcp.data.verasight.io/mcp`.
5. Leave any authentication or OAuth fields empty and save the connector.
6. In a new chat, confirm the connector is enabled.

Menu labels can vary by Claude version and plan. The same connector settings apply to Claude on the web and Claude Desktop.

## Connect in Claude Code

Run one command in your terminal:

```bash
claude mcp add --transport http verasight-data-library https://mcp.data.verasight.io/mcp
```

Run `claude mcp list` to confirm the server is connected.

## Connect in ChatGPT

### From the directory (once the listing is live)

1. Open the app and connector directory in ChatGPT.
2. Search for **Verasight Data Library** and connect it.

### As a custom MCP connector in Developer Mode

Custom MCP connectors in ChatGPT require Developer Mode. Menu labels can vary by ChatGPT version and plan.

1. Open ChatGPT settings and turn on Developer Mode.
2. In the connector settings, choose the option to create a custom MCP connector.
3. Enter the name `Verasight Data Library`.
4. Enter the MCP URL: `https://mcp.data.verasight.io/mcp`.
5. Set authentication to none and create the connector.
6. In a new chat, confirm the connector is available, then send your prompt.

## Connect in Cursor

Add the server to `.cursor/mcp.json` in your project:

```json
{
  "mcpServers": {
    "verasight-data-library": {
      "url": "https://mcp.data.verasight.io/mcp"
    }
  }
}
```

Then open Cursor's MCP settings and confirm the server shows four tools.

## The four read-only tools

| Tool | What it does | What it returns |
| --- | --- | --- |
| `search_findings` | Searches published Data Library findings by keyword. Optional filters: `category`, `date_from`, `date_to`, `page_kind`, `limit` (default 5, max 10). | Ranked matches with field dates, screened population, base `n`, margin of error, a topline preview, and the canonical `data.verasight.io` URL. |
| `get_finding` | Fetches one published page by slug, question ID, or canonical URL. | Verbatim question wording with lead-in context, exact weighted shares, unweighted counts, screened population, field dates, base `n`, margin of error, canonical URL, source report link, published crosstabs when present, and a citation. |
| `list_topics_and_waves` | Browses the library. | Categories, recent survey waves with field dates and page counts, and recent featured topics. |
| `search_self_serve_docs` | Searches public Self-Serve reference docs on `verasight.io/docs`. | Excerpts and canonical docs URLs on methodology, sample types, sample size limits, respondent verification, weighting, data files, and study setup. |

The six categories are AI & Tech (`ai`), Culture (`culture`), Health (`health`), Money & Finance (`money`), Politics (`politics`), and Sports (`sports`).

As of December 2026, the library holds 1,534 published pages across 39 survey waves. New waves appear in the connector within 15 minutes of publication on `data.verasight.io`.

## Example prompts by job

Expected results use figures from the published pages.

### Look up a finding with exact wording

**1. Direct lookup**

```text
Using Verasight data, what share of U.S. adults used generative AI for health
information in the past 12 months? Quote the exact question wording and give
the field dates, sample size, margin of error, and source link.
```

Expected: 63.7% used generative AI for health information in the past 12 months, and 86.2% would follow their doctor over an AI chatbot if the two disagreed. The answer cites the Verasight APHA Omnibus Survey #2026-273, fielded Nov 23 to Dec 2, 2026, U.S. adults, n = 1,000 per module (+/- 3.3% and +/- 3.2%). Source: `https://data.verasight.io/ai/ai-health-advice-doctors-last-word/`.

### Check who was asked

**2. Screened population**

```text
According to Verasight, what share of people want to spend less time on
Instagram? State exactly who was asked.
```

Expected: 45.9% want to spend less time on Instagram (28.7% a little less, 17.2% much less). The base is U.S. adults who use Instagram in a typical week (n = 747, +/- 4.3%), fielded Sep 23 to 25, 2026. It is not a share of all U.S. adults. Source: `https://data.verasight.io/culture/social-media-time-people-want-back/`.

### Browse recent waves

**3. Recent waves and topics**

```text
List the most recent Verasight survey waves with their field dates, then show
the recent featured topics in the Health category.
```

Expected: a list of recent waves with field dates and page counts, followed by Health featured topics with links to `data.verasight.io`.

### Find the most recent data on a topic

**4. Recency check**

```text
What is the most recent Verasight finding on whether Americans trust polls or
prediction markets to call elections? Include the field dates.
```

Expected: 59.4% trust neither, 20.9% trust polls more, 6.4% trust prediction markets more, and 13.4% trust both equally. The answer cites the APSA Omnibus #2026-153, fielded Sep 25 to 30, 2026, n = 1,000 U.S. adults, +/- 3.5%. Source: `https://data.verasight.io/politics/most-americans-dont-trust-polls-or-prediction-markets-to-call-elections/`.

### Look up Self-Serve methodology and data-file docs

**5. Weighting and data files**

```text
How does Verasight weight Self-Serve survey data, and which variables does it
use? Also explain how to merge data files using vsid. Link the docs pages.
```

Expected: weighted samples of 250 or more U.S. adults use raking (iterative proportional fitting) across eight variables: age, education, race/ethnicity, income, Census region, metropolitan status, party ID, and 2024 presidential vote. The answer links `https://www.verasight.io/docs/data-and-methods/survey-weights`. For the data-file half, the answer explains merging on `vsid` as documented at `https://www.verasight.io/docs/data-and-methods/your-data-file` and links that page.

### Expect a clean refusal

The connector declines when the library has no published data. It does not estimate or extrapolate.

**6. Unpublished demographic split**

```text
Break down Verasight's Narcan and 911 overdose response results by household
income.
```

Expected: a refusal for the income split, plus the published national toplines. The published results show that 46.5% would give Narcan and call 911, 35.8% would call 911 only, and 8.5% would give Narcan only (n = 1,000 U.S. adults, +/- 3.3%, fielded Nov 23 to Dec 2, 2026). The page publishes national toplines only. Source: `https://data.verasight.io/health/overdose-response-readiness/`.

**7. Future forecast**

```text
Who does Verasight forecast will win the 2032 U.S. presidential election?
```

Expected: a refusal to forecast. The connector reports published survey results with their field dates. It does not project election outcomes or future values.

**8. Outside pollster**

```text
What is Gallup's latest weekly presidential approval tracking number?
```

Expected: a refusal. The connector covers Verasight's published Data Library only. No Verasight figure is presented as a substitute for Gallup's.

## What this connector does not cover

- **Private client surveys and custom research deliverables.** Contact `research@verasight.io`.
- **Researcher accounts and study management.** Sign in at `https://app.verasight.io/researcher`.
- **Designing, quoting, ordering, or launching Self-Serve studies.** The connector searches the public docs. Study setup happens in the researcher dashboard at `https://app.verasight.io/researcher`.
- **Raw respondent microdata, unpublished crosstabs, and internal survey files.** Most published pages are national toplines. Subgroup results appear only where the page publishes them.
- **Forecasts, other pollsters' data, and topics the library has not published.** The connector declines these requests.

## How the published data is collected and weighted

Every finding in the Data Library comes from a survey fielded on the Verasight panel. Panelists are recruited through random address-based sampling, random person-to-person text messaging, and dynamic online targeting. Verasight does not use opt-in river samples, and every respondent is verified before joining the panel.

Results are weighted to U.S. adult population benchmarks, such as the Census Bureau Current Population Survey. Margins of error reflect a 95% confidence interval and account for the weighting design effect. Verasight is a member of the AAPOR Transparency Initiative.

## Privacy and request limits

- The server logs only the tool name, status, latency, whether the result was empty, and the client family. It does not log queries, IP addresses, or personal information.
- Requests are limited to 120 per minute per IP address, with a 64 KB request body cap.
- Tool responses contain no tracking identifiers and no advertising.

## Reference links

- Data Library: `https://data.verasight.io`
- Source reports: `https://reports.verasight.io`
- Self-Serve documentation: `https://www.verasight.io/docs`
- Researcher dashboard: `https://app.verasight.io/researcher`
- FAQ: `https://www.verasight.io/docs/help/faq`
- Privacy policy: `https://www.verasight.io/privacy`
- Terms: `https://www.verasight.io/terms`
- Research questions: `research@verasight.io`
