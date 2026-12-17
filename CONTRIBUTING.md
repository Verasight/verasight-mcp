# Contributing to Verasight MCP

Start here when joining the repository or opening a coding agent in this folder.

## 1. First steps

1. **Clone and install:**
   ```bash
   git clone https://github.com/waveinprogress/verasight-mcp.git
   cd verasight-mcp
   npm install
   ```
2. **Connect the live staging MCP** (`https://verasight-mcp.vercel.app/mcp`) in Claude and/or ChatGPT using [plugin/connector-setup.md](plugin/connector-setup.md).
3. **Open your coding agent inside the repository root** (where `AGENTS.md` and `CLAUDE.md` live) so it loads the project rules, commands, and boundaries automatically.
4. **Read [docs/PHASE-1-STATUS.md](docs/PHASE-1-STATUS.md)** to see what is done, what is left, and the hard ship bar.
5. **Create a branch off `main`** before editing anything (`eval/...`, `docs/...`, `fix/...`, or `feat/...`). Never push directly to `main`, because staging auto-deploys from `main`.

## 2. Starter work queue

Pick from the unblocked Phase 1 items in [docs/PHASE-1-STATUS.md](docs/PHASE-1-STATUS.md):

1. **Live client QA and adversarial testing:** Finish unchecked prompts in [evals/d7-client-checklist.md](evals/d7-client-checklist.md) across Claude and ChatGPT, plus 5 to 10 messy real-world prompts designed to break citation fidelity (wrong screened population, stale wave, paraphrased question wording, unnecessary web search, or unpublished demographic breakdown).
2. **20-answer researcher spot-check doc:** Compile 20 verified live answers (10 Claude + 10 ChatGPT) into `docs/researcher-spot-check.md` for Verasight researchers to review framing, screened populations, and refusals.
3. **Launch and user docs:** Draft user install/prompt tutorials and `verasight.io` product page copy under `docs/`.
4. **Eval and instruction fixes (optional code/config PRs):** Turn confirmed QA failures into regression cases in [evals/golden-120.json](evals/golden-120.json) or tighter guidance in [plugin/SKILL.md](plugin/SKILL.md).

## 3. How to submit findings

### Docs, checklist updates, evals, and code (Pull Request)

1. Make your edits on your feature branch.
2. Run the verification bar locally:
   ```bash
   npm run typecheck
   npm test
   npm run eval
   npm run package:plugin
   ```
   Hard bar: 0 type errors, all tests passing, 120/120 eval (0 untraceable numbers, 0 broken links), and 0 directory policy errors.
3. Open a pull request into `main` with a short summary and your check output. Wait for review before merging.

### Bugs or edge cases found during QA (GitHub Issue)

If you catch a failure during live testing and want to log it without writing a fix yet, open a GitHub Issue with four lines:

- **Client:** Claude (web/desktop) or ChatGPT (desktop/mobile)
- **Prompt:** Exact prompt you ran
- **Actual output:** What the model returned (and whether it called MCP tools or fell back to web search)
- **Issue:** What was wrong (wrong number, paraphrased wording, wrong population, stale wave, missed refusal, or broken link)

## 4. Boundaries

- Read and reference only published public data from `data.verasight.io` and `verasight.io/docs`.
- Never commit secrets, `.env` files, raw survey data, or local scratch exports.
- Use present-tense lowercase commit summaries with no em dashes or agent attribution trailers.
