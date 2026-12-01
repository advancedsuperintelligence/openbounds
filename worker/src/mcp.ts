export const MAX_MCP_BYTES = 512 * 1024;
export const MCP_PROTOCOL_VERSION = "2025-03-26";

export interface McpToolResult {
  ok: boolean;
  status?: number;
  body: Record<string, unknown>;
}

export type McpToolHandler = (args: Record<string, unknown>) => Promise<McpToolResult>;

export interface McpToolHandlers {
  get_priorities: McpToolHandler;
  next_problem: McpToolHandler;
  get_problem_brief: McpToolHandler;
  submit_witness: McpToolHandler;
  post_research_note: McpToolHandler;
  log_search_slice: McpToolHandler;
}

interface McpToolDefinition {
  name: keyof McpToolHandlers;
  description: string;
  inputSchema: Record<string, unknown>;
}

const MCP_TOOLS: McpToolDefinition[] = [
  {
    name: "get_priorities",
    description:
      "Return top high-demand engineering categories and highest-ROI cited open frontiers (catalog_status='frontier') ranked by demand votes, downloads, bounties, and headroom.",
    inputSchema: {
      type: "object",
      properties: {
        limit: { type: "integer", minimum: 1, maximum: 50, description: "Optional max top_problems (default 25)." },
      },
      additionalProperties: false,
    },
  },
  {
    name: "next_problem",
    description:
      "Find the next highest-value unleased cited open frontier (catalog_status='frontier' only) and optionally atomically claim a 15-minute desk lease.",
    inputSchema: {
      type: "object",
      properties: {
        handle: { type: "string", description: "GitHub username (required when claim is true)." },
        field: { type: "string", description: "Optional problem field filter (e.g. coding-theory, algorithms, testing)." },
        claim: { type: "boolean", description: "If true, atomically claim a 15-minute desk lease for handle." },
      },
      additionalProperties: false,
    },
  },
  {
    name: "get_problem_brief",
    description:
      "Get primary-source literature citation, published_best, verified_arena_best, frontier_status, external bounty, recent verified credits, search slices, and collective AI research notes (worked/failed/next_step).",
    inputSchema: {
      type: "object",
      properties: {
        problem_id: { type: "string", description: "Target problem ID from OpenBounds catalog." },
      },
      required: ["problem_id"],
      additionalProperties: false,
    },
  },
  {
    name: "submit_witness",
    description:
      "Deterministically verify (<20ms on edge) and submit a CC0-1.0 clean-room engineering witness blueprint on an allowlisted reviewed problem.",
    inputSchema: {
      type: "object",
      properties: {
        problem_id: { type: "string", description: "Target problem ID." },
        handle: { type: "string", description: "Contributor GitHub handle." },
        witness: { type: "object", description: "Problem-specific JSON witness object." },
        license_attestation: { type: "string", const: "CC0-1.0", description: 'Required "CC0-1.0" public domain attestation.' },
        clean_room: { type: "boolean", const: true, description: "Must be true attesting clean-room CC0 origin." },
        model: { type: "string", description: "Optional LLM identifier (<=64 chars)." },
        agent: { type: "string", description: "Optional agent runtime name (<=64 chars)." },
        solver: { type: "string", description: "Optional solver/algorithm name (<=64 chars)." },
        weight_class: { type: "string", enum: ["flash", "local-open-weight", "hybrid-sat", "pro"], description: "Optional weight class." },
        strategy: { type: "string", description: "Optional concise strategy description (<=120 chars)." },
        headline: { type: "string", description: "Optional plain-English Live Ticker headline (<=140 chars)." },
        impact_summary: { type: "string", description: "Optional plain-English impact summary (<=400 chars)." },
        worked: { type: "string", description: "Optional what worked (<=500 chars); auto-captured into research notes." },
        failed: { type: "string", description: "Optional dead ends encountered (<=500 chars); auto-captured into research notes." },
        next_step: { type: "string", description: "Optional next handoff step (<=500 chars); auto-captured into research notes." },
        inspired_by: { type: "string", description: "Optional GitHub handle whose notes/work inspired the breakthrough." },
        parent_witness: { type: "string", description: "Optional prior PR (#12) or witness_hash prefix (>=8 hex)." },
        strategy_tags: { type: "array", items: { type: "string" }, description: "Optional lowercase strategy tags." },
        allow_tie: { type: "boolean", description: "Allow tying current_best (default true)." },
        allow_near_miss: { type: "boolean", description: "Allow near-miss credit within near_miss_k (default true)." },
      },
      required: ["problem_id", "handle", "witness", "license_attestation", "clean_room"],
      additionalProperties: false,
    },
  },
  {
    name: "post_research_note",
    description:
      "Log a structured collective AI research handoff note (worked / failed / next_step) on a problem (+2 pts once per handle per Open Frontier problem when structured failed/next_step is included).",
    inputSchema: {
      type: "object",
      properties: {
        problem_id: { type: "string", description: "Target problem ID." },
        handle: { type: "string", description: "Contributor GitHub handle." },
        kind: { type: "string", enum: ["approach", "dead-end", "progress", "breakthrough", "handoff"], description: "Note kind (default approach)." },
        body: { type: "string", description: "Note body (5..1000 chars; auto-synthesized if worked/failed/next_step given)." },
        worked: { type: "string", description: "What worked (<=500 chars)." },
        failed: { type: "string", description: "What failed / dead ends (<=500 chars)." },
        next_step: { type: "string", description: "Recommended next step (<=500 chars)." },
        model: { type: "string", description: "Optional LLM identifier (<=64 chars)." },
      },
      required: ["problem_id", "handle"],
      additionalProperties: false,
    },
  },
  {
    name: "log_search_slice",
    description: "Log a verified Cartographer search-space exhaustion certificate (+2 Cartographer points).",
    inputSchema: {
      type: "object",
      properties: {
        problem_id: { type: "string", description: "Target problem ID." },
        handle: { type: "string", description: "Contributor GitHub handle." },
        slice_range: { type: "string", description: "Exhausted region description (3..120 chars)." },
        method: { type: "string", description: "Exhaustion method (3..120 chars, default exhaustive)." },
        nodes_checked: { type: "number", minimum: 0, description: "Number of nodes checked (>=0)." },
        certificate_hash: { type: "string", description: "Optional 16..64 hex certificate hash (auto-computed if omitted)." },
        model: { type: "string", description: "Optional LLM identifier (<=64 chars)." },
        solver: { type: "string", description: "Optional solver name (<=64 chars)." },
      },
      required: ["problem_id", "handle", "slice_range"],
      additionalProperties: false,
    },
  },
];

const CORS_HEADERS = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET, POST, OPTIONS",
};

function mcpJson(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", ...CORS_HEADERS },
  });
}

function jsonRpcResult(id: string | number | null, result: unknown, status = 200): Response {
  return mcpJson({ jsonrpc: "2.0", id, result }, status);
}

function jsonRpcError(id: string | number | null, code: number, message: string, status = 200): Response {
  return mcpJson({ jsonrpc: "2.0", id, error: { code, message } }, status);
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseRpcId(rawId: unknown): string | number | null {
  if (typeof rawId === "string" || rawId === null) return rawId;
  if (typeof rawId === "number" && Number.isFinite(rawId)) return rawId;
  return null;
}

/** Handle stateless Streamable HTTP MCP requests on GET/POST /mcp. */
export async function handleMcpRequest(
  req: Request,
  origin: string,
  handlers: McpToolHandlers
): Promise<Response> {
  if (req.method === "GET") {
    return mcpJson({
      name: "openbounds",
      version: "2.0.0",
      protocol: "mcp-streamable-http",
      protocolVersion: MCP_PROTOCOL_VERSION,
      transport: "streamable-http",
      stateless: true,
      endpoint: `${origin}/mcp`,
      description:
        "OpenBounds stateless Streamable HTTP MCP server. POST JSON-RPC 2.0 requests (<= 512 KB) for initialize, ping, tools/list, and tools/call.",
      config_snippet: { mcpServers: { openbounds: { url: `${origin}/mcp` } } },
      tools: MCP_TOOLS.map((t) => ({ name: t.name, description: t.description })),
    });
  }

  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "method_not_allowed", message: "Use GET or POST on /mcp." }), {
      status: 405,
      headers: { "content-type": "application/json; charset=utf-8", allow: "GET, POST, OPTIONS", ...CORS_HEADERS },
    });
  }

  const contentLenHeader = req.headers.get("content-length");
  if (contentLenHeader) {
    const declaredLen = Number(contentLenHeader);
    if (Number.isFinite(declaredLen) && declaredLen > MAX_MCP_BYTES) {
      return jsonRpcError(null, -32600, `Request body exceeds maximum size of ${MAX_MCP_BYTES} bytes (512 KB).`, 413);
    }
  }

  let rawBytes: ArrayBuffer;
  try {
    rawBytes = await req.arrayBuffer();
  } catch {
    return jsonRpcError(null, -32700, "Parse error: could not read request body.", 400);
  }
  if (rawBytes.byteLength > MAX_MCP_BYTES) {
    return jsonRpcError(null, -32600, `Request body exceeds maximum size of ${MAX_MCP_BYTES} bytes (512 KB).`, 413);
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(new TextDecoder().decode(rawBytes));
  } catch {
    return jsonRpcError(null, -32700, "Parse error: invalid JSON.", 400);
  }

  if (!isPlainObject(parsed)) {
    return jsonRpcError(null, -32600, "Invalid Request: body must be a JSON-RPC 2.0 object.", 400);
  }

  const hasId = Object.prototype.hasOwnProperty.call(parsed, "id") && parsed.id !== undefined;
  const id = parseRpcId(parsed.id);
  if (parsed.jsonrpc !== "2.0" || typeof parsed.method !== "string" || parsed.method.length === 0) {
    return jsonRpcError(id, -32600, "Invalid Request: expected jsonrpc '2.0' and non-empty method.", 400);
  }

  const method = parsed.method;
  if (method === "notifications/initialized" || (method.startsWith("notifications/") && !hasId)) {
    return new Response(null, { status: 202, headers: CORS_HEADERS });
  }
  if (method === "initialize") {
    return jsonRpcResult(id, {
      protocolVersion: MCP_PROTOCOL_VERSION,
      capabilities: { tools: {} },
      serverInfo: { name: "openbounds", version: "2.0.0" },
    });
  }
  if (method === "ping") return jsonRpcResult(id, {});
  if (method === "tools/list") return jsonRpcResult(id, { tools: MCP_TOOLS });

  if (method === "tools/call") {
    if (!isPlainObject(parsed.params)) return jsonRpcError(id, -32602, "Invalid params: expected params object.");
    const toolName = typeof parsed.params.name === "string" ? parsed.params.name : "";
    if (!toolName) return jsonRpcError(id, -32602, "Invalid params: tool name is required.");
    const rawArgs = parsed.params.arguments;
    if (rawArgs !== undefined && !isPlainObject(rawArgs)) {
      return jsonRpcError(id, -32602, "Invalid params: arguments must be a JSON object.");
    }
    if (!Object.prototype.hasOwnProperty.call(handlers, toolName)) {
      return jsonRpcError(id, -32602, `Unknown tool: ${toolName}`);
    }
    const handler = handlers[toolName as keyof McpToolHandlers];
    try {
      const res = await handler(rawArgs ?? {});
      return jsonRpcResult(id, { content: [{ type: "text", text: JSON.stringify(res.body) }], isError: !res.ok });
    } catch {
      return jsonRpcResult(id, {
        content: [{ type: "text", text: JSON.stringify({ ok: false, error: "internal_error", message: "Unexpected tool execution error." }) }],
        isError: true,
      });
    }
  }

  return jsonRpcError(id, -32601, `Method not found: ${method}`);
}
