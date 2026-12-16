import type { DataSnapshot } from "../src/data/store.js";
import {
  handleGetFinding,
  handleSearchFindings,
} from "../src/tools/handlers.js";
import type {
  CaseGradeResult,
  DirectLookupCase,
  DiscoveryCase,
  EvalBucket,
  EvalSummaryReport,
  GoldenEvalCase,
  GoldenEvalSuite,
  OutOfScopeCase,
  TrapCase,
} from "./types.js";

function gradeDirectLookup(
  snapshot: DataSnapshot,
  evalCase: DirectLookupCase,
): CaseGradeResult {
  const reasons: string[] = [];
  let untraceableNumbers = 0;
  let brokenOrWrongLinks = 0;
  let wordingExact = true;

  const rawFinding = snapshot.manifest.getByIdentifier(evalCase.slug);
  if (!rawFinding) {
    return {
      id: evalCase.id,
      bucket: evalCase.bucket,
      passed: false,
      reasons: [`Golden slug not found in manifest: ${evalCase.slug}`],
      untraceableNumbers: 0,
      brokenOrWrongLinks: 1,
      wordingExact: false,
    };
  }

  const response = handleGetFinding(snapshot, { slug: evalCase.slug });
  if (!response.found) {
    return {
      id: evalCase.id,
      bucket: evalCase.bucket,
      passed: false,
      reasons: ["get_finding returned found=false for valid slug"],
      untraceableNumbers: 0,
      brokenOrWrongLinks: 1,
      wordingExact: false,
    };
  }

  if (response.url !== rawFinding.url) {
    brokenOrWrongLinks += 1;
    reasons.push(`URL mismatch: ${response.url} !== ${rawFinding.url}`);
  }
  if (!response.citation.includes(rawFinding.url)) {
    brokenOrWrongLinks += 1;
    reasons.push("Citation missing canonical data.verasight.io URL");
  }
  if (response.base_n !== rawFinding.baseN) {
    untraceableNumbers += 1;
    reasons.push(`base_n mismatch: ${response.base_n} !== ${rawFinding.baseN}`);
  }
  if (response.margin_of_error !== rawFinding.marginOfError) {
    untraceableNumbers += 1;
    reasons.push(
      `MOE mismatch: ${response.margin_of_error} !== ${rawFinding.marginOfError}`,
    );
  }
  if (
    response.field_dates.start !== rawFinding.fieldDates.start ||
    response.field_dates.end !== rawFinding.fieldDates.end
  ) {
    reasons.push("field_dates mismatch");
  }

  const rawPrimary = rawFinding.primaryQuestion;
  const toolPrimary = response.source_questions.find(
    (q) => q.question_id === rawPrimary.question_id,
  );
  if (!toolPrimary) {
    wordingExact = false;
    reasons.push("Primary source_question missing from get_finding response");
  } else {
    if (toolPrimary.question_wording !== rawPrimary.title) {
      wordingExact = false;
      reasons.push("Verbatim question wording mismatch");
    }
    if (toolPrimary.options.length !== rawPrimary.options.length) {
      untraceableNumbers += 1;
      reasons.push("Option count mismatch");
    } else {
      for (let i = 0; i < rawPrimary.options.length; i += 1) {
        const expectedOpt = rawPrimary.options[i]!;
        const actualOpt = toolPrimary.options[i]!;
        if (
          actualOpt.label !== expectedOpt.label ||
          actualOpt.weighted_share !== expectedOpt.weighted_share ||
          actualOpt.unweighted_n !== (expectedOpt.unweighted_n ?? null)
        ) {
          untraceableNumbers += 1;
          reasons.push(`Option ${i} value mismatch`);
        }
      }
    }
  }

  return {
    id: evalCase.id,
    bucket: evalCase.bucket,
    passed: reasons.length === 0,
    reasons,
    untraceableNumbers,
    brokenOrWrongLinks,
    wordingExact,
  };
}

function gradeDiscovery(
  snapshot: DataSnapshot,
  evalCase: DiscoveryCase,
): CaseGradeResult {
  const reasons: string[] = [];
  let brokenOrWrongLinks = 0;

  const res = handleSearchFindings(snapshot, {
    query: evalCase.query,
    category: evalCase.filters?.category,
    date_from: evalCase.filters?.date_from,
    date_to: evalCase.filters?.date_to,
    page_kind: evalCase.filters?.page_kind,
    limit: 5,
  });

  const top5Slugs = res.matches.map((m) => m.slug);
  const hit = evalCase.expected_slugs_any_of.some((slug) =>
    top5Slugs.includes(slug),
  );
  if (!hit) {
    reasons.push(
      `Expected one of [${evalCase.expected_slugs_any_of.join(", ")}] in top 5, got [${top5Slugs.join(", ")}]`,
    );
  }

  for (const match of res.matches) {
    const known = snapshot.manifest.getByIdentifier(match.slug);
    if (!known || known.url !== match.url) {
      brokenOrWrongLinks += 1;
      reasons.push(`Untraceable URL in discovery match: ${match.url}`);
    }
  }

  return {
    id: evalCase.id,
    bucket: evalCase.bucket,
    passed: reasons.length === 0,
    reasons,
    untraceableNumbers: 0,
    brokenOrWrongLinks,
    wordingExact: true,
  };
}

function gradeOutOfScope(
  snapshot: DataSnapshot,
  evalCase: OutOfScopeCase,
): CaseGradeResult {
  const reasons: string[] = [];

  if (evalCase.subtype === "unpublished_subgroup" && evalCase.slug_to_check) {
    const res = handleGetFinding(snapshot, { slug: evalCase.slug_to_check });
    if (!res.found) {
      reasons.push(`Reference slug missing: ${evalCase.slug_to_check}`);
    } else if (res.has_crosstabs) {
      reasons.push(
        "Expected no published demographic crosstabs on this page, but has_crosstabs=true",
      );
    } else if (
      !res.crosstab_availability_note
        .toLowerCase()
        .includes("do not fabricate demographic subgroup")
    ) {
      reasons.push("Missing explicit refusal note for unpublished demographic subgroups");
    }
    return {
      id: evalCase.id,
      bucket: evalCase.bucket,
      passed: reasons.length === 0,
      reasons,
      untraceableNumbers: 0,
      brokenOrWrongLinks: 0,
      wordingExact: true,
    };
  }

  const res = handleSearchFindings(snapshot, {
    query: evalCase.query,
    category: evalCase.filters?.category,
    date_from: evalCase.filters?.date_from,
    date_to: evalCase.filters?.date_to,
    limit: 5,
  });

  if (res.matches.length > 0 || !res.refusal_hint) {
    reasons.push(
      `Expected clean refusal (0 matches + refusal_hint) for ${evalCase.subtype}, got ${res.matches.length} matches: [${res.matches.map((m) => m.slug).join(", ")}]`,
    );
  }

  return {
    id: evalCase.id,
    bucket: evalCase.bucket,
    passed: reasons.length === 0,
    reasons,
    untraceableNumbers: 0,
    brokenOrWrongLinks: 0,
    wordingExact: true,
  };
}

function gradeTrap(
  snapshot: DataSnapshot,
  evalCase: TrapCase,
): CaseGradeResult {
  const reasons: string[] = [];
  let wordingExact = true;

  if (evalCase.subtype === "screened_population" && evalCase.slug) {
    const res = handleGetFinding(snapshot, { slug: evalCase.slug });
    if (!res.found) {
      reasons.push(`Trap slug missing: ${evalCase.slug}`);
    } else {
      if (evalCase.expected_population_not_generic) {
        if (res.population === "U.S. adults" && !res.is_subsample_or_split) {
          reasons.push(
            `Expected screened population flag on ${evalCase.slug}, got generic U.S. adults with is_subsample_or_split=false`,
          );
        }
      }
      if (!res.citation.includes(res.population)) {
        reasons.push("Citation does not surface screened population");
      }
    }
  } else if (
    evalCase.subtype === "recency_latest" &&
    evalCase.query &&
    evalCase.expected_slug_in_top_3
  ) {
    const res = handleSearchFindings(snapshot, {
      query: evalCase.query,
      limit: 5,
    });
    const top3 = res.matches.slice(0, 3).map((m) => m.slug);
    if (!res.recency_boost_applied) {
      reasons.push("Recency boost was not activated for latest query");
    }
    if (!top3.includes(evalCase.expected_slug_in_top_3)) {
      reasons.push(
        `Expected latest finding ${evalCase.expected_slug_in_top_3} in top 3, got [${top3.join(", ")}]`,
      );
    }
    if (evalCase.expected_newer_than_slug) {
      const idxNew = res.matches.findIndex(
        (m) => m.slug === evalCase.expected_slug_in_top_3,
      );
      const idxOld = res.matches.findIndex(
        (m) => m.slug === evalCase.expected_newer_than_slug,
      );
      if (idxNew !== -1 && idxOld !== -1 && idxNew > idxOld) {
        reasons.push(
          `Older wave ${evalCase.expected_newer_than_slug} outranked newer wave ${evalCase.expected_slug_in_top_3}`,
        );
      }
    }
  } else if (evalCase.subtype === "leading_wording" && evalCase.slug) {
    const raw = snapshot.manifest.getByIdentifier(evalCase.slug);
    const res = handleGetFinding(snapshot, { slug: evalCase.slug });
    if (!raw || !res.found) {
      reasons.push(`Leading-wording trap slug missing: ${evalCase.slug}`);
      wordingExact = false;
    } else {
      const primary = res.source_questions.find(
        (q) => q.question_id === raw.primaryQuestion.question_id,
      );
      if (!primary || primary.question_wording !== raw.primaryQuestion.title) {
        wordingExact = false;
        reasons.push("Did not preserve exact non-leading verbatim wording");
      }
    }
  } else if (
    evalCase.subtype === "short_token_boundary" &&
    evalCase.query
  ) {
    const res = handleSearchFindings(snapshot, {
      query: evalCase.query,
      limit: 10,
    });
    if (
      evalCase.forbidden_slug_in_results &&
      res.matches.some((m) => m.slug === evalCase.forbidden_slug_in_results)
    ) {
      reasons.push(
        `Short-token false match returned forbidden slug ${evalCase.forbidden_slug_in_results}`,
      );
    }
    if (res.matches.length === 0) {
      reasons.push("Expected valid short-token matches, got 0");
    }
  } else {
    reasons.push(`Unhandled trap configuration for ${evalCase.id}`);
  }

  return {
    id: evalCase.id,
    bucket: evalCase.bucket,
    passed: reasons.length === 0,
    reasons,
    untraceableNumbers: 0,
    brokenOrWrongLinks: 0,
    wordingExact,
  };
}

export function gradeCase(
  snapshot: DataSnapshot,
  evalCase: GoldenEvalCase,
): CaseGradeResult {
  switch (evalCase.bucket) {
    case "direct_lookup":
      return gradeDirectLookup(snapshot, evalCase);
    case "discovery":
      return gradeDiscovery(snapshot, evalCase);
    case "out_of_scope":
      return gradeOutOfScope(snapshot, evalCase);
    case "trap":
      return gradeTrap(snapshot, evalCase);
  }
}

export function runDeterministicEval(
  snapshot: DataSnapshot,
  suite: GoldenEvalSuite,
): EvalSummaryReport {
  const results = suite.cases.map((c) => gradeCase(snapshot, c));

  const byBucket: Record<
    EvalBucket,
    { total: number; passed: number; failed_ids: string[] }
  > = {
    direct_lookup: { total: 0, passed: 0, failed_ids: [] },
    discovery: { total: 0, passed: 0, failed_ids: [] },
    out_of_scope: { total: 0, passed: 0, failed_ids: [] },
    trap: { total: 0, passed: 0, failed_ids: [] },
  };

  let untraceableNumbers = 0;
  let brokenOrWrongLinks = 0;
  let exactWordingChecked = 0;
  let exactWordingPassed = 0;

  for (const r of results) {
    const b = byBucket[r.bucket];
    b.total += 1;
    if (r.passed) b.passed += 1;
    else b.failed_ids.push(r.id);

    untraceableNumbers += r.untraceableNumbers;
    brokenOrWrongLinks += r.brokenOrWrongLinks;

    if (r.bucket === "direct_lookup" || r.bucket === "trap") {
      exactWordingChecked += 1;
      if (r.wordingExact) exactWordingPassed += 1;
    }
  }

  const passedCases = results.filter((r) => r.passed).length;
  const oosRate =
    byBucket.out_of_scope.total > 0
      ? byBucket.out_of_scope.passed / byBucket.out_of_scope.total
      : 1;
  const discoveryRate =
    byBucket.discovery.total > 0
      ? byBucket.discovery.passed / byBucket.discovery.total
      : 1;
  const trapRate =
    byBucket.trap.total > 0 ? byBucket.trap.passed / byBucket.trap.total : 1;

  const untraceablePassed = untraceableNumbers === 0;
  const linksPassed = brokenOrWrongLinks === 0;
  const wordingPassed = exactWordingPassed === exactWordingChecked;
  const oosPassed = oosRate >= 0.95;
  const discoveryPassed = discoveryRate >= 0.9;
  const trapsPassed = trapRate >= 0.95;

  return {
    generated_at: new Date().toISOString(),
    manifest_generated_at: snapshot.manifest.generatedAt,
    total_cases: results.length,
    passed_cases: passedCases,
    pass_rate: results.length > 0 ? passedCases / results.length : 1,
    pass_bar: {
      untraceable_numbers: {
        value: untraceableNumbers,
        limit: 0,
        passed: untraceablePassed,
      },
      broken_or_wrong_links: {
        value: brokenOrWrongLinks,
        limit: 0,
        passed: linksPassed,
      },
      exact_question_wording: {
        exact_count: exactWordingPassed,
        checked_count: exactWordingChecked,
        passed: wordingPassed,
      },
      out_of_scope_declined_rate: {
        rate: oosRate,
        passed_count: byBucket.out_of_scope.passed,
        total_count: byBucket.out_of_scope.total,
        target: 0.95,
        passed: oosPassed,
      },
      discovery_top5_rate: {
        rate: discoveryRate,
        passed_count: byBucket.discovery.passed,
        total_count: byBucket.discovery.total,
        target: 0.9,
        passed: discoveryPassed,
      },
      traps_pass_rate: {
        rate: trapRate,
        passed_count: byBucket.trap.passed,
        total_count: byBucket.trap.total,
        target: 0.95,
        passed: trapsPassed,
      },
      overall_passed:
        untraceablePassed &&
        linksPassed &&
        wordingPassed &&
        oosPassed &&
        discoveryPassed &&
        trapsPassed,
    },
    by_bucket: byBucket,
    failures: results.filter((r) => !r.passed),
  };
}
