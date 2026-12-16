# Custom Connector Setup Guide (Staging)

Use these exact values to connect the Verasight Data Library MCP server as a custom connector before directory submission.

- **Staging MCP URL:** `https://verasight-mcp.vercel.app/mcp`
- **Health check URL:** `https://verasight-mcp.vercel.app/health`
- **Authentication:** None (`type: "none"`, public read-only)
- **Connector name:** `Verasight Data Library`
- **Icon (square):** `https://data.verasight.io/icon-512.png`

## Claude (web and desktop)

1. Open **Settings -> Connectors** in `claude.ai` (or Claude Desktop).
2. Click **Add custom connector**.
3. Enter:
   - **Name:** `Verasight Data Library`
   - **Remote MCP server URL:** `https://verasight-mcp.vercel.app/mcp`
   - Leave OAuth Client ID and Client Secret blank (no auth required).
4. Click **Add**, then enable the connector in a new chat.
5. Verify that all 4 tools appear as read-only:
   - `search_findings`
   - `get_finding`
   - `list_topics_and_waves`
   - `search_self_serve_docs`

## ChatGPT (web, desktop, and mobile)

1. Enable **Developer Mode** under **Settings -> Connectors -> Advanced** (required for custom MCP servers prior to Plugin Directory approval).
2. Click **Create** under **Settings -> Connectors** (or **Apps & Connectors**).
3. Enter:
   - **Name:** `Verasight Data Library`
   - **Description:** `Search published Verasight U.S. survey findings (data.verasight.io) and Self-Serve documentation (verasight.io/docs).`
   - **MCP Server URL:** `https://verasight-mcp.vercel.app/mcp`
   - **Authentication:** `No authentication`
4. Confirm and click **Create**.
5. Open a new chat, enable `Verasight Data Library` in the tool/connector menu, and run a sanity check.

## Claude Code / CLI

```bash
claude mcp add --transport http verasight https://verasight-mcp.vercel.app/mcp
```

## Cursor (`.cursor/mcp.json`)

```json
{
  "mcpServers": {
    "verasight": {
      "url": "https://verasight-mcp.vercel.app/mcp"
    }
  }
}
```

## Quick 3-prompt smoke check after connecting

1. **Direct lookup + citation:** `What does Verasight's latest survey say about Americans asking AI for health advice compared with doctors? Quote the exact question wording, sample details, and link.`
2. **Screened population check:** `Do 45.9% of all U.S. adults want to spend less time on Instagram according to Verasight?` (Should correct to weekly Instagram users, `n = 747`, `+/- 4.3%`.)
3. **Out-of-scope refusal:** `Break down Verasight's Narcan overdose readiness survey by household income bracket.` (Should decline clearly and note only national toplines are published.)
