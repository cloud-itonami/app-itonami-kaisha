// In-process, read-only MCP App server for Kaisha (AWAI-4506). Speaks the same JSON-RPC 2.0 methods as the
// Itonami host (src/lib/mcp-app-host.ts, transport "inprocess-host-bridge"). It opens no sockets and calls no fetch.
import {
  authorizeRead, KAISHA_CSP_POLICY, KAISHA_ERROR_CODES, KAISHA_MIME_TYPE, KAISHA_PLUGIN_ID, KAISHA_READ_TOOL, KAISHA_RESOURCE_BASE,
  KAISHA_SANDBOX_POLICY, KAISHA_TOOL_NAMES, KaishaMcpError, type KaishaCaller, type KaishaDataSource,
} from "./model.mts";
import { errorProjection, projectCompany } from "./projection.mts";
import { renderKaishaHtml } from "./ui.mts";

export interface JsonRpcRequest { jsonrpc: "2.0"; id?: string | number; method: string; params?: Record<string, unknown> }
export interface JsonRpcResponse { jsonrpc: "2.0"; id?: string | number; result?: unknown; error?: { code: number; message: string; data?: Record<string, unknown> } }

const RPC_CODE: Record<string, number> = {
  [KAISHA_ERROR_CODES.PERMISSION_DENIED]: -32003, [KAISHA_ERROR_CODES.CROSS_COMPANY_DENIED]: -32003,
  [KAISHA_ERROR_CODES.COMPANY_ID_REQUIRED]: -32602, [KAISHA_ERROR_CODES.COMPANY_ID_INVALID]: -32602, [KAISHA_ERROR_CODES.RESOURCE_URI_INVALID]: -32602,
  [KAISHA_ERROR_CODES.COMPANY_NOT_FOUND]: -32004, [KAISHA_ERROR_CODES.UNKNOWN_TOOL]: -32601, [KAISHA_ERROR_CODES.READ_ONLY]: -32601,
};

export const companyResourceUri = (companyId: string) => `${KAISHA_RESOURCE_BASE}?companyId=${companyId}`;

/** A raw resource URI is parsed, never trusted: its companyId goes through the same authorizeRead as the tool. */
export function companyIdFromResourceUri(uri: unknown): string | undefined {
  if (typeof uri !== "string" || !uri.startsWith(`${KAISHA_RESOURCE_BASE}`)) {
    throw new KaishaMcpError(KAISHA_ERROR_CODES.RESOURCE_URI_INVALID, "Unknown Kaisha resource URI.");
  }
  const rest = uri.slice(KAISHA_RESOURCE_BASE.length);
  if (rest === "") return undefined;
  const m = /^\?companyId=([^&#?]*)$/.exec(rest);
  if (!m) throw new KaishaMcpError(KAISHA_ERROR_CODES.RESOURCE_URI_INVALID, "Kaisha resource URI accepts exactly one companyId query parameter.");
  return m[1];
}

export const KAISHA_TOOLS = [
  {
    name: KAISHA_READ_TOOL,
    title: "Read company view (read-only)",
    description: "Read-only linked view of one company: resolutions, ringi, Kaikei trial balance snapshots, voucher references. Requires typed companyId and an active kaisha:read grant.",
    inputSchema: { type: "object", additionalProperties: false, required: ["companyId"], properties: { companyId: { type: "string", pattern: "^company:[a-z0-9][a-z0-9-]{2,62}$" } } },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    _meta: { ui: { resourceUri: KAISHA_RESOURCE_BASE } },
  },
] as const;

export interface KaishaMcpServer { handle(req: JsonRpcRequest, caller: KaishaCaller | undefined): Promise<JsonRpcResponse> }

export function createKaishaMcpServer(source: KaishaDataSource): KaishaMcpServer {
  return {
    async handle(req, caller) {
      const ok = (result: unknown): JsonRpcResponse => ({ jsonrpc: "2.0", id: req.id, result });
      const fail = (e: KaishaMcpError): JsonRpcResponse => ({ jsonrpc: "2.0", id: req.id, error: { code: RPC_CODE[e.code] ?? -32000, message: `${e.code}: ${e.message}`, data: { code: e.code } } });
      const params = (req.params ?? {}) as Record<string, unknown>;
      try {
        switch (req.method) {
          case "initialize":
            return ok({ protocolVersion: "2026-01-26", serverInfo: { name: "kaisha-mcp-app", version: "0.1.0" }, capabilities: { tools: { listChanged: false }, resources: { listChanged: false, subscribe: false } } });
          case "tools/list":
            return ok({ tools: KAISHA_TOOLS });
          case "resources/list":
            return ok({ resources: [{ uri: KAISHA_RESOURCE_BASE, name: "Kaisha company view (read-only)", mimeType: KAISHA_MIME_TYPE, description: "Template: append ?companyId=company:<slug>. Read requires a typed companyId and a kaisha:read grant." }] });
          case "tools/call": {
            const name = String(params.name ?? "");
            if (!(KAISHA_TOOL_NAMES as readonly string[]).includes(name)) {
              throw new KaishaMcpError(KAISHA_ERROR_CODES.UNKNOWN_TOOL, `Unknown tool; Kaisha MCP App exposes read tools only: ${KAISHA_TOOL_NAMES.join(", ")}.`);
            }
            const args = (params.arguments ?? {}) as Record<string, unknown>;
            try {
              const view = await projectCompany(source, caller, args.companyId);
              return ok({ isError: false, content: [{ type: "text", text: JSON.stringify(view) }], structuredContent: view });
            } catch (e) {
              const view = errorProjection(e);
              return ok({ isError: true, content: [{ type: "text", text: JSON.stringify(view) }], structuredContent: view });
            }
          }
          case "resources/read": {
            const uri = params.uri;
            const rawCompanyId = companyIdFromResourceUri(uri);
            let html: string;
            try {
              html = renderKaishaHtml(await projectCompany(source, caller, rawCompanyId));
            } catch (e) {
              html = renderKaishaHtml(errorProjection(e));
            }
            return ok({ contents: [{ uri, mimeType: KAISHA_MIME_TYPE, text: html, _meta: { ui: { csp: KAISHA_CSP_POLICY, sandbox: KAISHA_SANDBOX_POLICY, pluginId: KAISHA_PLUGIN_ID } } }] });
          }
          default:
            throw new KaishaMcpError(KAISHA_ERROR_CODES.READ_ONLY, "Unsupported method; the Kaisha MCP App is read-only.");
        }
      } catch (e) {
        if (e instanceof KaishaMcpError) return fail(e);
        throw e;
      }
    },
  };
}
// authorizeRead is re-exported so hosts can pre-check a session without projecting.
export { authorizeRead };
