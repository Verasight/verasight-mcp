import { createServer } from "node:http";
import { createHttpHandler } from "./http/app.js";

const port = Number(process.env.PORT ?? 3080);
const handler = createHttpHandler();

const server = createServer(async (req, res) => {
  try {
    const protocol = "http";
    const host = req.headers.host ?? `localhost:${port}`;
    const url = new URL(req.url ?? "/", `${protocol}://${host}`);

    const headers = new Headers();
    for (const [key, value] of Object.entries(req.headers)) {
      if (Array.isArray(value)) {
        for (const v of value) headers.append(key, v);
      } else if (value !== undefined) {
        headers.set(key, value);
      }
    }

    let body: Buffer | undefined;
    if (req.method !== "GET" && req.method !== "HEAD") {
      const chunks: Buffer[] = [];
      for await (const chunk of req) {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
      }
      if (chunks.length > 0) {
        body = Buffer.concat(chunks);
      }
    }

    const webRequest = new Request(url, {
      method: req.method,
      headers,
      body: body ? new Uint8Array(body) : undefined,
    });

    const webResponse = await handler(webRequest);

    res.statusCode = webResponse.status;
    webResponse.headers.forEach((value, key) => {
      res.setHeader(key, value);
    });

    const arrayBuf = await webResponse.arrayBuffer();
    res.end(Buffer.from(arrayBuf));
  } catch (err) {
    res.statusCode = 500;
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    const message =
      err instanceof Error ? err.message : "Internal server error";
    res.end(JSON.stringify({ error: message }));
  }
});

server.listen(port, () => {
  console.log(
    JSON.stringify({
      event: "server_started",
      port,
      endpoints: ["/mcp", "/health", "/.well-known/openai-apps-challenge"],
    }),
  );
});
