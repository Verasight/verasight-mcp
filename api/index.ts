import { createHttpHandler } from "../src/http/app.js";

const handler = createHttpHandler();

export async function GET(request: Request): Promise<Response> {
  return handler(request);
}
