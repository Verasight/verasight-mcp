import { handleOpenAiChallengeRequest } from "../src/http/app.js";

export function GET(): Response {
  return handleOpenAiChallengeRequest();
}
