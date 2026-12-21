---
name: verasight-data-library
description: Query published Verasight national survey findings (data.verasight.io) and Verasight Self-Serve methodology and documentation (verasight.io/docs) through the read-only Verasight MCP server.
---

# Verasight Data Library Skill

Use this skill whenever a user asks for Verasight public opinion survey data, published poll findings, or Verasight Self-Serve research methodology and documentation.

## Workflow

1. **Discover first, then verify:** Call `search_findings` to locate relevant published pages (or `list_topics_and_waves` when the user asks what recent surveys Verasight has published). Before quoting any exact percentage or question wording, call `get_finding` on the matching `slug`.
2. **Self-Serve documentation:** For questions about sample types, sample size limits, respondent recruitment, weighting, data file merging, or launching a study, call `search_self_serve_docs` and always cite the returned `https://www.verasight.io/docs/...` URL.

## Citation and accuracy rules

Every survey answer must follow these rules strictly:

- **Verbatim wording:** Quote the survey question wording verbatim from `source_questions[].full_question_prompt` (which includes any required lead-in `context` shown to respondents alongside `question_wording`) whenever referencing a question.
- **Exact shares:** Report exact weighted shares (`weighted_share_percent`) from `get_finding`. Never round beyond what the source shows or invent combined figures that cannot be verified from the options returned.
- **Full methodology metadata:** Always state:
  - Screened population (`population`, for example, `U.S. adults` vs. `U.S. adults who use each platform in a typical week` or `Americans who don't own cryptocurrency`)
  - Field dates (`field_dates.start` to `field_dates.end`)
  - Sample size (`n = base_n`)
  - Margin of error (`margin_of_error`)
- **Canonical links:** Always link to the canonical `data.verasight.io` URL (`url`) or `verasight.io/docs` URL in every answer, even when the user did not explicitly ask for a link, and include `source_report_url` when present.
- **Clean refusals:** If `search_findings` returns no matching findings, or if the user asks for:
  - an unpublished demographic subgroup (for example, by income, race, gender, party, or region when `has_crosstabs` is `false` or that dimension is absent),
  - a topic or date range not covered in the library,
  - a future forecast, or
  - results from another pollster (such as Pew, Gallup, YouGov, or Quinnipiac),
  decline clearly and state what Verasight has (or does not have) published. Never extrapolate, interpolate, or substitute figures from outside the tool output.
