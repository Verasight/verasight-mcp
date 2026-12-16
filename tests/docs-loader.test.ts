import { describe, expect, it } from "vitest";
import { parseSelfServeDocs } from "../src/data/docs-loader.js";

const SAMPLE_DOCS = `# Verasight Self-Serve documentation

> Verasight Self-Serve enables researchers to instantly launch studies to our verified community.

Source: https://www.verasight.io/docs

## How Verasight Self-Serve works

1. Create a researcher account.
2. Build your survey and configure sample size.

# Your data file

> How to download and merge your Verasight data file in R or Python.

Source: https://www.verasight.io/docs/data-and-methods/your-data-file

## Merging in R

\`\`\`r
# Your survey export: read the column names, then skip two rows
# This comment starts with a hash and must NOT split the document
df <- read.csv("export.csv")
\`\`\`

## Column overview

Each row is keyed by vsid.

# Pricing and payment

> Transparent per-respondent pricing for Verasight Self-Serve.

Source: https://www.verasight.io/docs/run-your-study/pricing-and-payment

## Pricing grid

Standard U.S. adult general population samples start at $2.50 per complete for short surveys.
`;

describe("parseSelfServeDocs", () => {
  it("parses pages and sections with canonical URLs without splitting on # comments inside fenced code blocks", () => {
    const docs = parseSelfServeDocs(SAMPLE_DOCS);

    expect(docs.pages).toHaveLength(3);
    expect(docs.pages[0]?.title).toBe("Verasight Self-Serve documentation");
    expect(docs.pages[0]?.url).toBe("https://www.verasight.io/docs");

    const dataFilePage = docs.pages[1];
    expect(dataFilePage?.title).toBe("Your data file");
    expect(dataFilePage?.url).toBe(
      "https://www.verasight.io/docs/data-and-methods/your-data-file",
    );
    expect(dataFilePage?.sections.map((s) => s.heading)).toEqual([
      "Merging in R",
      "Column overview",
    ]);

    const pricingPage = docs.pages[2];
    expect(pricingPage?.url).toBe(
      "https://www.verasight.io/docs/run-your-study/pricing-and-payment",
    );
    expect(docs.sections.length).toBeGreaterThanOrEqual(4);
  });
});
