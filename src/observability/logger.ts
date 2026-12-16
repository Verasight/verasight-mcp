export type ClientFamily = "claude" | "chatgpt" | "cursor" | "other";

export function classifyClientFamily(userAgent?: string): ClientFamily {
  if (!userAgent) return "other";
  const ua = userAgent.toLowerCase();
  if (ua.includes("claude") || ua.includes("anthropic")) return "claude";
  if (ua.includes("openai") || ua.includes("chatgpt")) return "chatgpt";
  if (ua.includes("cursor")) return "cursor";
  return "other";
}

export interface ToolCallLogEvent {
  event: "mcp_tool_call";
  tool: string;
  status: "ok" | "error";
  latency_ms: number;
  empty_result: boolean;
  client?: string;
}

export function logToolCall(event: ToolCallLogEvent): void {
  if (process.env.VERASIGHT_DISABLE_LOGS === "1" || process.env.VITEST) {
    return;
  }
  const payload: Record<string, unknown> = {
    event: event.event,
    tool: event.tool,
    status: event.status,
    latency_ms: event.latency_ms,
    empty_result: event.empty_result,
    client_family: classifyClientFamily(event.client),
  };
  // Privacy-safe aggregate log line only: never log raw user queries, IPs, or PII
  console.log(JSON.stringify(payload));
}
