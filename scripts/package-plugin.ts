import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createDataStore } from "../src/data/store.js";
import { createHttpHandler } from "../src/http/app.js";
import {
  lintPluginAndTools,
  type PluginManifest,
  type ToolMetadataItem,
} from "../src/plugin/policy-lint.js";
import { SERVER_INSTRUCTIONS } from "../src/tools/register.js";

async function getRegisteredTools(): Promise<ToolMetadataItem[]> {
  const store = createDataStore({
    fetcher: (async () => new Response("{}", { status: 200 })) as typeof fetch,
  });
  const handler = createHttpHandler({ store });
  const res = await handler(
    new Request("https://mcp.data.verasight.io/mcp", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json, text/event-stream",
      },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        method: "tools/list",
        params: {},
      }),
    }),
  );
  const rpc = (await res.json()) as {
    result: { tools: ToolMetadataItem[] };
  };
  return rpc.result.tools;
}

async function main() {
  const args = process.argv.slice(2);
  let targetUrl: string | undefined;
  for (let i = 0; i < args.length; i += 1) {
    if (args[i] === "--url" && args[i + 1]) {
      targetUrl = args[i + 1];
      i += 1;
    }
  }

  const rootDir = process.cwd();
  const manifestPath = path.join(rootDir, "plugin/plugin.json");
  const skillPath = path.join(rootDir, "plugin/SKILL.md");

  const rawManifest = JSON.parse(
    fs.readFileSync(manifestPath, "utf8"),
  ) as PluginManifest;
  if (targetUrl) {
    rawManifest.mcp_server.url = targetUrl;
  }

  const tools = await getRegisteredTools();
  const lint = lintPluginAndTools(rawManifest, tools, SERVER_INSTRUCTIONS);

  console.log("=== Directory Policy Lint ===");
  console.log(JSON.stringify(lint.counts, null, 2));
  if (!lint.passed) {
    console.error("Policy lint FAILED:");
    for (const err of lint.errors) {
      console.error(`  - ${err}`);
    }
    process.exitCode = 1;
    return;
  }
  console.log("Policy lint PASSED (0 errors).");

  const skillText = fs.readFileSync(skillPath, "utf8");
  const stagingDir = fs.mkdtempSync(path.join(os.tmpdir(), "verasight-plugin-"));
  const outZip = path.join(rootDir, "dist/verasight-plugin.zip");

  try {
    const skillDestDir = path.join(
      stagingDir,
      "skills/verasight-data-library",
    );
    fs.mkdirSync(skillDestDir, { recursive: true });
    fs.writeFileSync(
      path.join(stagingDir, "plugin.json"),
      JSON.stringify(rawManifest, null, 2) + "\n",
    );
    fs.writeFileSync(path.join(skillDestDir, "SKILL.md"), skillText);

    fs.mkdirSync(path.dirname(outZip), { recursive: true });
    if (fs.existsSync(outZip)) fs.unlinkSync(outZip);

    execFileSync("zip", ["-rq", outZip, "."], { cwd: stagingDir });
    const stat = fs.statSync(outZip);
    console.log(
      `Packaged ${outZip} (${stat.size} bytes, endpoint=${rawManifest.mcp_server.url})`,
    );
  } finally {
    fs.rmSync(stagingDir, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
