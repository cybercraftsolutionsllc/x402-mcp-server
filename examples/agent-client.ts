/**
 * Reference Agent Client
 *
 * Shows how an AI agent (or any MCP client) would:
 *  1. Call a paid tool → receive a 402 response
 *  2. Parse the 402 payload
 *  3. Route payment through the Stellar facilitator
 *  4. Retry the call with the payment proof
 *
 * Run with:
 *   npx tsx examples/agent-client.ts
 */

import axios from "axios";
import {
  PaymentOption,
  PaymentProof,
  X402PaymentRequired,
} from "../src/types.js";

// ─────────────────────────────────────────────
//  Config
// ─────────────────────────────────────────────

const FACILITATOR_URL =
  process.env.X402_FACILITATOR_URL ?? "https://facilitator.x402.org";

/** The agent's Stellar keypair (would come from a smart wallet in production) */
const AGENT_SECRET = process.env.AGENT_STELLAR_SECRET ?? "";

// ─────────────────────────────────────────────
//  Payment Routing
// ─────────────────────────────────────────────

/**
 * Asks the x402 facilitator to build and sign a payment transaction
 * for the given payment option, using the agent's keypair.
 */
async function routePaymentThroughFacilitator(
  option: PaymentOption,
  agentSecret: string
): Promise<PaymentProof> {
  // In production, the facilitator signs a Stellar transaction on behalf
  // of the agent's smart wallet.
  const response = await axios.post<PaymentProof>(
    `${FACILITATOR_URL}/pay`,
    {
      option,
      agentSecret, // ⚠️ never do this in prod — use server-side signing
    },
    { timeout: 15_000 }
  );
  return response.data;
}

// ─────────────────────────────────────────────
//  Paid Tool Call Flow
// ─────────────────────────────────────────────

/**
 * Calls an MCP tool that may require payment.
 *
 * This simulates what an MCP client library would do automatically
 * once x402 support is built into clients like Claude Desktop.
 */
async function callPaidTool(
  serverBaseUrl: string,
  toolName: string,
  toolInput: Record<string, unknown>
): Promise<unknown> {
  // ── Attempt 1: Call without payment ──────────────────────────────────────
  const attempt1 = await axios.post(
    `${serverBaseUrl}/tools/${toolName}`,
    toolInput,
    { validateStatus: () => true }
  );

  if (attempt1.status !== 200 || !attempt1.data?.isError) {
    return attempt1.data;
  }

  // ── Parse 402 payload ─────────────────────────────────────────────────────
  let x402Payload: X402PaymentRequired | undefined;
  try {
    const parsed = JSON.parse(attempt1.data.content[0].text);
    if (parsed.error === "x402") {
      x402Payload = parsed.payload as X402PaymentRequired;
    }
  } catch {
    // Not an x402 error — rethrow original
    return attempt1.data;
  }

  if (!x402Payload) return attempt1.data;

  const option = x402Payload.accepts[0];
  if (!option) throw new Error("No payment options in 402 response");

  console.log(
    `\n💳 Payment required: ${option.maxAmountRequired} USDC → ${option.payTo}`
  );
  console.log(`   Resource: ${option.resource}`);

  // ── Route payment through facilitator ─────────────────────────────────────
  console.log(`\n🔄 Routing through facilitator at ${FACILITATOR_URL}...`);
  const proof = await routePaymentThroughFacilitator(option, AGENT_SECRET);

  // ── Encode proof as base64 ────────────────────────────────────────────────
  const paymentHeader = Buffer.from(JSON.stringify(proof)).toString("base64");

  // ── Attempt 2: Retry with payment proof ───────────────────────────────────
  console.log(`\n✅ Payment proof obtained, retrying tool call...`);
  const attempt2 = await axios.post(
    `${serverBaseUrl}/tools/${toolName}`,
    toolInput,
    {
      headers: { "X-PAYMENT": paymentHeader },
      validateStatus: () => true,
    }
  );

  return attempt2.data;
}

// ─────────────────────────────────────────────
//  Demo
// ─────────────────────────────────────────────

async function demo() {
  console.log("x402-mcp-server — Reference Agent Client Demo\n");
  console.log("=".repeat(50));

  try {
    const result = await callPaidTool(
      "http://localhost:3000",
      "paid_sentiment",
      { text: "Stellar is a great blockchain for payments!" }
    );
    console.log("\n📦 Tool result:", JSON.stringify(result, null, 2));
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("Error:", msg);
    console.log("\nNote: Start the server first with: npm run dev");
  }
}

demo();
