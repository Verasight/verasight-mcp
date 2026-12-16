import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import type { GoldenEvalSuite } from "../evals/types.js";

describe("golden-120 evaluation suite", () => {
  const suitePath = path.resolve(process.cwd(), "evals/golden-120.json");
  const suite = JSON.parse(
    fs.readFileSync(suitePath, "utf8"),
  ) as GoldenEvalSuite;

  it("contains exactly 120 unique cases with the required 50/30/25/15 bucket split across all 6 categories", () => {
    expect(suite.cases).toHaveLength(120);

    const ids = new Set(suite.cases.map((c) => c.id));
    expect(ids.size).toBe(120);

    const counts = {
      direct_lookup: 0,
      discovery: 0,
      out_of_scope: 0,
      trap: 0,
    };
    const categories = new Set<string>();

    for (const c of suite.cases) {
      counts[c.bucket] += 1;
      if ("category" in c) {
        categories.add(c.category);
      }
    }

    expect(counts).toEqual({
      direct_lookup: 50,
      discovery: 30,
      out_of_scope: 25,
      trap: 15,
    });

    expect([...categories].sort()).toEqual([
      "ai",
      "culture",
      "health",
      "money",
      "politics",
      "sports",
    ]);
  });
});
