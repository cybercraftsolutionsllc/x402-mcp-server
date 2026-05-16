/**
 * definePaidTool()
 *
 * The single export that makes x402-mcp-server useful.
 *
 * Wraps any MCP tool handler with a price tag.
 * Before the handler runs, payment is verified via x402 + Stellar.
 *
 * Usage:
 *   const myTool = definePaidTool({
 *     name: "sentiment-analysis",
 *     description: "Analyze sentiment of a text block",
 *     inputSchema: { text: { type: "string" } },
 *     priceUSDC: 0.01,
 *     payTo: "GABC...XYZ",
 *     handler: async ({ text }) => ({ content: [{ type: "text", text: analyze(text) }] }),
 *   });
 */

import { PaidToolConfig, ToolResult } from "./types.js";
import { processPaymentGate } from "./middleware/x402.js";

export interface PaidTool {
  /** The tool name — forwarded directly to MCP */
  name: string;
  /** Description visible to AI agents */
  description: string;
  /** JSON Schema for tool input parameters */
  inputSchema: {
    type: "object";
    properties: Record<string, unknown>;
    required?: string[];
  };
  /** Price in USDC — informational, also enforced at payment gate */
  priceUSDC: number;
  /**
   * The gated call function.
   * Pass the raw X-PAYMENT header (if any) from the MCP request metadata.
   */
  call: (
    input: Record<string, unknown>,
    paymentHeader?: string
  ) => Promise<ToolResult>;
}

/**
 * Wraps a tool handler with x402 payment enforcement.
 */
export function definePaidTool<TInput extends Record<string, unknown>>(
  config: PaidToolConfig<TInput>
): PaidTool {
  return {
    name: config.name,
    description: `[${config.priceUSDC} USDC/call] ${config.description}`,
    inputSchema: {
      type: "object",
      properties: config.inputSchema as Record<string, unknown>,
    },
    priceUSDC: config.priceUSDC,
    call: async (
      input: Record<string, unknown>,
      paymentHeader?: string
    ): Promise<ToolResult> => {
      return processPaymentGate(paymentHeader, config as PaidToolConfig, input);
    },
  };
}
