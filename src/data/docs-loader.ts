export interface DocSection {
  id: string;
  pageTitle: string;
  pageUrl: string;
  heading: string;
  url: string;
  content: string;
}

export interface DocPage {
  title: string;
  description: string | null;
  url: string;
  body: string;
  sections: DocSection[];
}

export interface ParsedSelfServeDocs {
  pages: DocPage[];
  sections: DocSection[];
}

function slugifyHeading(heading: string): string {
  return heading
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

function splitPageSections(
  pageTitle: string,
  pageUrl: string,
  bodyLines: string[],
): DocSection[] {
  const sections: DocSection[] = [];
  let currentHeading = pageTitle;
  let currentLines: string[] = [];
  let inFence = false;
  let hasExplicitHeading = false;

  const flush = () => {
    const text = currentLines.join("\n").trim();
    if (!text) return;
    const anchor = hasExplicitHeading ? `#${slugifyHeading(currentHeading)}` : "";
    sections.push({
      id: `${pageUrl}${anchor}`,
      pageTitle,
      pageUrl,
      heading: currentHeading,
      url: `${pageUrl}${anchor}`,
      content: text,
    });
  };

  for (const line of bodyLines) {
    if (line.trimStart().startsWith("```")) {
      inFence = !inFence;
      currentLines.push(line);
      continue;
    }

    if (!inFence && line.startsWith("## ")) {
      flush();
      hasExplicitHeading = true;
      currentHeading = line.slice(3).trim();
      currentLines = [];
      continue;
    }

    currentLines.push(line);
  }

  flush();
  return sections;
}

export function parseSelfServeDocs(rawMarkdown: string): ParsedSelfServeDocs {
  const lines = rawMarkdown.split(/\r?\n/);

  interface PageBoundary {
    startLine: number;
    title: string;
  }

  const boundaries: PageBoundary[] = [];
  let inFence = false;

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i]!;
    if (line.trimStart().startsWith("```")) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;

    if (line.startsWith("# ")) {
      // Confirm this is a top-level doc page by checking for a nearby "Source: https://www.verasight.io/docs..."
      let hasSource = false;
      for (let j = i + 1; j <= Math.min(i + 8, lines.length - 1); j += 1) {
        if (/^Source:\s+https?:\/\/[^\s]+/i.test(lines[j]!)) {
          hasSource = true;
          break;
        }
        if (lines[j]!.startsWith("# ") || lines[j]!.startsWith("## ")) {
          break;
        }
      }
      if (hasSource) {
        boundaries.push({
          startLine: i,
          title: line.slice(2).trim(),
        });
      }
    }
  }

  const pages: DocPage[] = [];
  const allSections: DocSection[] = [];

  for (let b = 0; b < boundaries.length; b += 1) {
    const start = boundaries[b]!.startLine;
    const end =
      b + 1 < boundaries.length ? boundaries[b + 1]!.startLine : lines.length;
    const chunk = lines.slice(start, end);
    const title = boundaries[b]!.title;

    let description: string | null = null;
    let url = "https://www.verasight.io/docs";
    let bodyStartIndex = 1;

    for (let k = 1; k < Math.min(chunk.length, 10); k += 1) {
      const line = chunk[k]!.trim();
      if (line.startsWith("> ") && !description) {
        description = line.slice(2).trim();
        bodyStartIndex = k + 1;
      } else if (/^Source:\s+(https?:\/\/[^\s]+)/i.test(line)) {
        const match = line.match(/^Source:\s+(https?:\/\/[^\s]+)/i);
        if (match?.[1]) {
          url = match[1].trim();
        }
        bodyStartIndex = k + 1;
        break;
      }
    }

    const bodyLines = chunk.slice(bodyStartIndex);
    const body = bodyLines.join("\n").trim();
    const sections = splitPageSections(title, url, bodyLines);

    pages.push({
      title,
      description,
      url,
      body,
      sections,
    });
    allSections.push(...sections);
  }

  return {
    pages,
    sections: allSections,
  };
}
