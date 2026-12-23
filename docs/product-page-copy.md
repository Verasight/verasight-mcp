# Draft: Verasight Data Library MCP product page

> Draft for Verasight review. Target public URL: `https://data.verasight.io/mcp` (hosted alongside the Data Library). Confirm that `https://mcp.verasight.io/mcp` is live before publishing.

## Suggested page metadata

- **SEO title:** Verasight Data Library MCP: Cite Published Survey Findings
- **Meta description:** Read-only MCP server for Verasight's public Data Library. Search published U.S. survey findings with exact wording, weighted shares, dates, and sources.
- **H1:** Verasight Data Library MCP
- **Dek:** Search and cite our published U.S. public opinion research from inside your AI assistant. Public findings only, read-only, no account needed.

---

# Verasight Data Library MCP

The Verasight Data Library MCP is a read-only server that lets Claude, ChatGPT, Cursor, and other MCP clients search and cite the published findings on [data.verasight.io](https://data.verasight.io). It covers only our public Data Library, plus the public Self-Serve reference docs at [verasight.io/docs](https://www.verasight.io/docs). It does not reach private client surveys, researcher accounts, raw respondent files, unpublished crosstabs, or Self-Serve study ordering. It requires no API key and no login.

## What you can look up

The server reads the Data Library's public feed (`structured-output.json`). As of December 2026, that is 1,534 published pages across 39 survey waves and 6 categories: AI & Tech, Culture, Health, Money & Finance, Politics, and Sports. New waves become searchable within 15 minutes of publication.

It offers 4 tools:

- `search_findings` searches featured topics and indexed questions by keyword, category, and field date.
- `get_finding` returns the full record for one published page.
- `list_topics_and_waves` lists categories, recent survey waves, and recent featured topics.
- `search_self_serve_docs` searches public documentation on methodology, sample types, weighting, respondent verification, and data files.

## What this MCP does not connect to

- Private client surveys or custom research deliverables.
- Verasight researcher accounts.
- Raw respondent microdata, internal survey files, or unpublished crosstabs.
- Self-Serve study design, quotes, orders, or launches. The docs tool looks up reference pages only.

Most published pages are national toplines. If a subgroup breakdown is not published, the server does not return one.

## How each answer stays traceable to a published page

`get_finding` returns the verbatim question wording, exact weighted shares, unweighted counts, screened population, field dates, base n, margin of error, the canonical `data.verasight.io` URL, the source report link, and a ready-to-use citation.

For example, we fielded the Verasight APHA Omnibus Survey #2026-273 from Nov 23 to Dec 2, 2026, among U.S. adults (n = 1,000 per module). In it, 63.7% had used generative AI for health information in the past 12 months (+/- 3.3%). The source is the page [Americans ask AI about health, but doctors still get the last word](https://data.verasight.io/ai/ai-health-advice-doctors-last-word/).

Screened populations stay attached to the number. Among U.S. adults who use Instagram in a typical week (n = 747, +/- 4.3%, fielded Sep 23 to 25, 2026), 45.9% want to spend less time on it. That share does not describe all U.S. adults. Source: [data.verasight.io/culture/social-media-time-people-want-back](https://data.verasight.io/culture/social-media-time-people-want-back/).

When the Data Library has no published data on a topic, date range, forecast, or subgroup, the server instructs the assistant to say so. The [overdose response finding](https://data.verasight.io/health/overdose-response-readiness/) is national toplines only, so the assistant declines a request for a household income split.

We test the server with a 120-prompt evaluation suite. It has 5 pass bars:

- 0 untraceable numbers.
- 0 broken links.
- 100% verbatim question wording.
- At least 95% of out-of-scope requests declined.
- At least 90% of discovery prompts return the right page in the top 5 results.

## Where the underlying data comes from

Every finding comes from a survey fielded on the Verasight panel. We recruit panelists through random address-based sampling, random person-to-person text messaging, and dynamic online targeting. We do not use opt-in river samples, and every respondent is verified before joining the panel.

We weight results to U.S. adult population benchmarks such as the Census Bureau's Current Population Survey. Margins of error reflect a 95% confidence interval that accounts for the weighting design effect. We are a member of the AAPOR Transparency Initiative.

## Prompts to try

- "What share of U.S. adults used generative AI for health information in the past year? Cite the Verasight source."
- "Do Instagram users want to spend less time on it? Include the screened population and margin of error."
- "Do Americans trust polls or prediction markets more to call elections? Give the exact question wording."
- "How does Verasight weight Self-Serve samples of 250 or more U.S. adults?"

## How to connect Claude, ChatGPT, or Cursor

Add the server as a remote MCP connector with this URL:

```
https://mcp.verasight.io/mcp
```

Leave authentication empty. Setup differs by client, so follow the [install guide](https://data.verasight.io/mcp#connect) for the exact steps in Claude, ChatGPT, and Cursor.

In Cursor, the MCP configuration entry looks like this:

```json
{
  "mcpServers": {
    "verasight-data-library": { "url": "https://mcp.verasight.io/mcp" }
  }
}
```

Our server logs record only the tool name, status, latency, whether the result was empty, and the client family. They never record your queries or IP address. See our [privacy policy](https://www.verasight.io/privacy) and [terms](https://www.verasight.io/terms).

## Start with the install guide

Follow the [install guide](https://data.verasight.io/mcp#connect), browse the published findings at [data.verasight.io](https://data.verasight.io), or email [research@verasight.io](mailto:research@verasight.io) with questions.
