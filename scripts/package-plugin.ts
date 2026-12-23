import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createDataStore } from "../src/data/store.js";
import { createHttpHandler } from "../src/http/app.js";
import {
  lintPluginAndTools,
  type ClaudeDirectoryMetadata,
  type McpManifest,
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
  let demoUrl: string | undefined;
  for (let i = 0; i < args.length; i += 1) {
    if (args[i] === "--url" && args[i + 1]) {
      targetUrl = args[i + 1];
      i += 1;
    } else if (args[i] === "--demo-url" && args[i + 1]) {
      demoUrl = args[i + 1];
      i += 1;
    }
  }

  const rootDir = process.cwd();
  const pluginDir = path.join(rootDir, "plugin");
  const manifestPath = path.join(pluginDir, "plugin.json");
  const mcpPath = path.join(pluginDir, "mcp.json");
  const claudeDirPath = path.join(pluginDir, "claude-directory.json");
  const skillPath = path.join(pluginDir, "SKILL.md");

  const rawManifest = JSON.parse(
    fs.readFileSync(manifestPath, "utf8"),
  ) as PluginManifest;
  const rawMcp = JSON.parse(fs.readFileSync(mcpPath, "utf8")) as McpManifest;
  const rawClaude = fs.existsSync(claudeDirPath)
    ? (JSON.parse(
        fs.readFileSync(claudeDirPath, "utf8"),
      ) as ClaudeDirectoryMetadata)
    : undefined;

  if (targetUrl) {
    for (const server of Object.values(rawMcp.mcpServers)) {
      server.url = targetUrl;
    }
  }
  if (demoUrl) {
    rawManifest.extensions["com.openai"].review.demo_recording_url = demoUrl;
  }

  const tools = await getRegisteredTools();
  const lint = lintPluginAndTools({
    pluginManifest: rawManifest,
    mcpManifest: rawMcp,
    claudeDirectory: rawClaude,
    tools,
    serverInstructions: SERVER_INSTRUCTIONS,
    pluginBaseDir: pluginDir,
  });

  console.log("=== Directory Policy Lint ===");
  console.log(JSON.stringify(lint.counts, null, 2));
  for (const warning of lint.warnings) {
    console.warn(`WARNING: ${warning}`);
  }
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
      "skills",
      rawManifest.name,
    );
    fs.mkdirSync(skillDestDir, { recursive: true });
    fs.writeFileSync(
      path.join(stagingDir, "plugin.json"),
      JSON.stringify(rawManifest, null, 2) + "\n",
    );
    fs.writeFileSync(
      path.join(stagingDir, "mcp.json"),
      JSON.stringify(rawMcp, null, 2) + "\n",
    );
    fs.writeFileSync(path.join(skillDestDir, "SKILL.md"), skillText);

    // Copy every referenced visual asset under its relative path (e.g. ./assets/icon.png)
    const iface = rawManifest.extensions["com.openai"].interface;
    const assetPaths = new Set<string>(
      [
        iface.composerIcon,
        iface.composerIconDark,
        iface.logo,
        iface.logoDark,
      ].filter((p): p is string => Boolean(p)),
    );
    for (const relPath of assetPaths) {
      const srcAsset = path.resolve(pluginDir, relPath);
      const destAsset = path.resolve(stagingDir, relPath);
      fs.mkdirSync(path.dirname(destAsset), { recursive: true });
      fs.copyFileSync(srcAsset, destAsset);
    }

    fs.mkdirSync(path.dirname(outZip), { recursive: true });
    if (fs.existsSync(outZip)) fs.unlinkSync(outZip);

    execFileSync("zip", ["-rq", outZip, "."], { cwd: stagingDir });
    const stat = fs.statSync(outZip);
    const firstServer = Object.values(rawMcp.mcpServers)[0];
    console.log(
      `Packaged ${outZip} (${stat.size} bytes, endpoint=${firstServer?.url ?? "unknown"})`,
    );
  } finally {
    fs.rmSync(stagingDir, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
