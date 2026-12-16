import { handleHealthRequest } from "../src/http/app.js";

export async function GET(): Promise<Response> {
  return handleHealthRequest();
}
