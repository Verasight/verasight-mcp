# Staging Quick Setup (QA Only)

For full client setup instructions and example prompts, use the single source of truth: [docs/install-and-prompts.md](../docs/install-and-prompts.md).

Use these staging values for internal QA before `https://mcp.data.verasight.io/mcp` goes live:

- **Staging MCP URL:** `https://verasight-mcp.vercel.app/mcp`
- **Health check:** `https://verasight-mcp.vercel.app/health`
- **Auth:** None (`type: "none"`, public read-only)
- **Connector name:** `Verasight Data Library`
- **Square icon:** `https://data.verasight.io/icon-512.png`

## Quick CLI / editor snippets (staging)

Claude Code:
```bash
claude mcp add --transport http verasight-staging https://verasight-mcp.vercel.app/mcp
```

Cursor (`.cursor/mcp.json`):
```json
{
  "mcpServers": {
    "verasight-staging": {
      "url": "https://verasight-mcp.vercel.app/mcp"
    }
  }
}
```

## 3-prompt smoke check after connecting

1. **Direct lookup + citation:** `What does Verasight's latest survey say about Americans asking AI for health advice compared with doctors? Quote the exact question wording, sample details, and link.`
2. **Screened population:** `Do 45.9% of all U.S. adults want to spend less time on Instagram according to Verasight?` (Corrects to weekly Instagram users, `n = 747`, `+/- 4.3%`.)
3. **Out-of-scope refusal:** `Break down Verasight's Narcan overdose readiness survey by household income bracket.` (Declines and notes national toplines only.)
