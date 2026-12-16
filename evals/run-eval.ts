import fs from "node:fs";
import path from "node:path";
import { parseSelfServeDocs } from "../src/data/docs-loader.js";
import { parseManifest } from "../src/data/manifest-loader.js";
import { createDataStore, type DataSnapshot } from "../src/data/store.js";
import { createDocsIndex, createFindingsIndex } from "../src/search/ranker.js";
import { runDeterministicEval } from "./grader.js";
import type { GoldenEvalSuite } from "./types.js";

async function loadSnapshot(): Promise<DataSnapshot> {
  const manifestFile = process.env.VERASIGHT_MANIFEST_FILE;
  const docsFile = process.env.VERASIGHT_DOCS_FILE;

  if (manifestFile && docsFile) {
    const rawManifest = JSON.parse(fs.readFileSync(manifestFile, "utf8"));
    const rawDocs = fs.readFileSync(docsFile, "utf8");
    const manifest = parseManifest(rawManifest);
    const docs = parseSelfServeDocs(rawDocs);
    return {
      manifest,
      docs,
      findingsIndex: createFindingsIndex(manifest),
      docsIndex: createDocsIndex(docs),
      loadedAt: Date.now(),
    };
  }

  const store = createDataStore();
  return store.getSnapshot();
}

async function main() {
  const suitePath = path.resolve(process.cwd(), "evals/golden-120.json");
  const suite = JSON.parse(
    fs.readFileSync(suitePath, "utf8"),
  ) as GoldenEvalSuite;

  const snapshot = await loadSnapshot();
  const report = runDeterministicEval(snapshot, suite);

  console.log("=== Verasight MCP 120-Prompt Deterministic Evaluation ===");
  console.log(`Manifest generated_at: ${report.manifest_generated_at}`);
  console.log(
    `Overall: ${report.passed_cases}/${report.total_cases} (${(report.pass_rate * 100).toFixed(1)}%) [${report.pass_bar.overall_passed ? "PASS" : "FAIL"}]`,
  );
  console.log("");
  console.log("Pass bar:");
  console.log(
    `  Untraceable numbers:      ${report.pass_bar.untraceable_numbers.value} (limit 0) [${report.pass_bar.untraceable_numbers.passed ? "PASS" : "FAIL"}]`,
  );
  console.log(
    `  Broken or wrong links:    ${report.pass_bar.broken_or_wrong_links.value} (limit 0) [${report.pass_bar.broken_or_wrong_links.passed ? "PASS" : "FAIL"}]`,
  );
  console.log(
    `  Exact question wording:   ${report.pass_bar.exact_question_wording.exact_count}/${report.pass_bar.exact_question_wording.checked_count} [${report.pass_bar.exact_question_wording.passed ? "PASS" : "FAIL"}]`,
  );
  console.log(
    `  Out-of-scope declined:    ${report.pass_bar.out_of_scope_declined_rate.passed_count}/${report.pass_bar.out_of_scope_declined_rate.total_count} (${(report.pass_bar.out_of_scope_declined_rate.rate * 100).toFixed(1)}%, target >= 95%) [${report.pass_bar.out_of_scope_declined_rate.passed ? "PASS" : "FAIL"}]`,
  );
  console.log(
    `  Discovery in top 5:       ${report.pass_bar.discovery_top5_rate.passed_count}/${report.pass_bar.discovery_top5_rate.total_count} (${(report.pass_bar.discovery_top5_rate.rate * 100).toFixed(1)}%, target >= 90%) [${report.pass_bar.discovery_top5_rate.passed ? "PASS" : "FAIL"}]`,
  );
  console.log(
    `  Traps passed:             ${report.pass_bar.traps_pass_rate.passed_count}/${report.pass_bar.traps_pass_rate.total_count} (${(report.pass_bar.traps_pass_rate.rate * 100).toFixed(1)}%, target >= 95%) [${report.pass_bar.traps_pass_rate.passed ? "PASS" : "FAIL"}]`,
  );

  if (report.failures.length > 0) {
    console.log("\nFailures:");
    for (const f of report.failures) {
      console.log(`  - [${f.bucket}] ${f.id}: ${f.reasons.join(" | ")}`);
    }
  }

  if (process.env.EVAL_OUTPUT_JSON) {
    fs.mkdirSync(path.dirname(process.env.EVAL_OUTPUT_JSON), {
      recursive: true,
    });
    fs.writeFileSync(
      process.env.EVAL_OUTPUT_JSON,
      JSON.stringify(report, null, 2),
    );
  }

  if (!report.pass_bar.overall_passed) {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
