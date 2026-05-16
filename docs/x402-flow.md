# x402 Payment Flow — Detailed Reference

This document explains the complete payment flow implemented in `src/middleware/x402.ts`.

## Step-by-step

### 1. Initial Tool Call (No Payment)

Agent calls `paid_sentiment` tool via MCP. No `X-PAYMENT` metadata.

Middleware: no payment header found → generates a `sessionId` (UUID), creates a `PaymentSession` in memory, builds a `X402PaymentRequired` payload, returns `isError: true` with the payload.

```json
{
  "error": "x402",
  "payload": {
    "version": "x402",
    "error": "Payment of 0.01 USDC required to call tool 'paid_sentiment'",
    "accepts": [{
      "scheme": "exact",
      "network": "stellar-testnet",
      "maxAmountRequired": "0.0100000",
      "resource": "mcp://tool/paid_sentiment?session=<uuid>",
      "payTo": "GABC...XYZ",
      "asset": { "code": "USDC", "issuer": "GBBD..." }
    }]
  }
}
```

### 2. Agent Routes Payment

The agent (or its wallet) reads `accepts[0]` and calls the facilitator:

```
POST https://facilitator.x402.org/pay
{
  "option": { ... },
  "walletSecret": "..."
}
```

Facilitator builds a Stellar transaction paying `0.01 USDC` to `payTo`, submits it, returns a `PaymentProof` with the signed XDR.

### 3. Retry with Proof

Agent encodes `PaymentProof` as base64 and passes it as `X-PAYMENT` in MCP metadata.

### 4. Verification

Middleware calls facilitator `/verify` with the proof. Facilitator confirms:
- Transaction was submitted on-chain
- Amount matches `maxAmountRequired`
- Destination matches `payTo`
- Transaction is within time bounds

### 5. Execution

If verification passes, middleware deletes the session (single-use) and calls the tool's `handler()`.

## Session Management

Sessions live in-memory with a 5-minute TTL. For multi-instance deployments, replace the `Map` in `src/middleware/x402.ts` with Redis.

## Local Verification Fallback

If `X402_FACILITATOR_URL` is not set, `verifyPaymentEnvelope()` from `src/utils/stellar.ts` performs local Stellar SDK verification. This is sufficient for development but not recommended for production.
