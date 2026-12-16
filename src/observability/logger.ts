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
  };
  if (event.client) {
    payload.client = event.client;
  }
  // Privacy-safe aggregate log line only: never log raw user queries, IPs, or PII
  console.log(JSON.stringify(payload));
}
