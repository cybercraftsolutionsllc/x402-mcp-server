# GitHub Issues — x402-mcp-server

Copy each block below to create the 10 project issues.
Set up the pipeline (Project Board) first — instructions are in the main guide.

---

## Issue #1 — [CORE] Implement x402 middleware payment gate

**Labels:** `core`, `in-progress`
**Milestone:** v0.1.0
**Project column:** In Progress

### Description

Implement the core x402 payment middleware in `src/middleware/x402.ts`.

The middleware must:
- Accept or reject tool calls based on the presence and validity of an `X-PAYMENT` header
- Generate a `PaymentSession` and return a well-formed `X402PaymentRequired` 402 payload when no payment header is present
- Verify the `PaymentProof` against the x402 facilitator endpoint
- Fall back to local Stellar SDK verification when `X402_FACILITATOR_URL` is unset
- Delete sessions after single use to prevent replay attacks

### Acceptance criteria

- [ ] `processPaymentGate()` exported from `src/middleware/x402.ts`
- [ ] Returns `isError: true` with x402 JSON on missing payment
- [ ] Calls facilitator `/verify` and returns tool result on valid payment
- [ ] Session expires after 5 minutes
- [ ] Unit tests pass

### Related files
- `src/middleware/x402.ts`
- `src/utils/stellar.ts`
- `src/types.ts`

---

## Issue #2 — [CORE] Build `definePaidTool()` helper

**Labels:** `core`, `dx`
**Milestone:** v0.1.0
**Project column:** In Progress

### Description

Implement the `definePaidTool()` function in `src/definePaidTool.ts`.

This is the primary developer-facing API. A developer should be able to monetize any MCP tool with a single function call:

```typescript
export const myTool = definePaidTool({
  name: "my_tool",
  description: "Does something useful",
  inputSchema: { query: { type: "string" } },
  priceUSDC: 0.01,
  payTo: "GABC...XYZ",
  handler: async ({ query }) => ({ content: [{ type: "text", text: query }] }),
});
```

### Acceptance criteria

- [ ] Generic over `TInput` so handlers get typed input
- [ ] Prepends `[X USDC/call]` to description for agent discoverability
- [ ] Exposes `call(input, paymentHeader?)` function
- [ ] Correctly passes `paymentHeader` to `processPaymentGate()`
- [ ] Works end-to-end with a stdio MCP client

---

## Issue #3 — [INFRA] MCP server wiring and tool registration

**Labels:** `infra`
**Milestone:** v0.1.0
**Project column:** In Progress

### Description

Wire all paid tools into the MCP SDK in `src/server.ts`.

Tasks:
- Dynamically build Zod schemas from `inputSchema.properties` for each tool
- Register each `PaidTool` with `server.tool()` using the MCP SDK
- Extract `X-PAYMENT` from MCP request metadata and pass to `tool.call()`
- Export `startStdioServer()` for stdio transport

### Acceptance criteria

- [ ] All tools in `ALL_TOOLS` registered automatically
- [ ] Schema builder handles `string`, `number`, `boolean`, `array` types
- [ ] `X-PAYMENT` header forwarded correctly through MCP metadata
- [ ] Server starts cleanly with `npm run dev`

---

## Issue #4 — [TOOLS] Add three example paid tools

**Labels:** `tools`, `good-first-issue`
**Milestone:** v0.1.0
**Project column:** Todo

### Description

Add three example tools to `src/tools/index.ts` that demonstrate the range of `definePaidTool()`:

1. **`paid_echo`** — 0.001 USDC — echoes input, minimal viable paid tool
2. **`paid_word_count`** — 0.005 USDC — returns word/char/sentence counts
3. **`paid_sentiment`** — 0.01 USDC — stub sentiment scorer (positive/negative/neutral)

All three must read `payTo` from `process.env.STELLAR_PUBLIC_KEY`.

### Acceptance criteria

- [ ] Three tools exported and added to `ALL_TOOLS`
- [ ] Each tool has a distinct price and clear description
- [ ] `paid_sentiment` has a comment marking where to plug in a real NLP model
- [ ] README documents all three

---

## Issue #5 — [DX] Write reference agent client example

**Labels:** `dx`, `documentation`
**Milestone:** v0.1.0
**Project column:** Todo

### Description

Create `examples/agent-client.ts` — a runnable TypeScript script that shows the full x402 payment cycle from the agent's perspective:

1. Call tool → get 402
2. Parse 402 payload
3. Route payment through facilitator
4. Retry with `X-PAYMENT` header
5. Receive and log the tool result

This is critical documentation: it teaches developers (and AI agents) how to consume paid MCP tools.

### Acceptance criteria

- [ ] Script is runnable with `npx tsx examples/agent-client.ts`
- [ ] Comments explain every step of the x402 flow
- [ ] `AGENT_STELLAR_SECRET` warning note included
- [ ] README links to this file

---

## Issue #6 — [SECURITY] Replay attack prevention for payment sessions

**Labels:** `security`
**Milestone:** v0.2.0
**Project column:** Todo

### Description

Currently payment sessions are stored in-memory and deleted on first use. This needs hardening:

- [ ] Sessions must be deleted immediately after a successful verification (already done)
- [ ] Add a `usedProofs` Set that stores `txHash` values to prevent reuse across sessions
- [ ] Reject any proof whose `txHash` has already been seen
- [ ] Document TTL behavior and replay window in `docs/x402-flow.md`

### Notes

The facilitator is the primary replay-prevention mechanism. This issue adds a belt-and-suspenders local check.

---

## Issue #7 — [INFRA] Redis-backed session store for multi-instance deployments

**Labels:** `infra`, `scalability`
**Milestone:** v0.2.0
**Project column:** Todo

### Description

The current in-memory `Map` session store breaks when running multiple server instances behind a load balancer.

Add an optional Redis adapter:

```typescript
// src/middleware/sessionStore.ts
export interface SessionStore {
  get(id: string): Promise<PaymentSession | null>;
  set(id: string, session: PaymentSession, ttlMs: number): Promise<void>;
  delete(id: string): Promise<void>;
}
```

When `REDIS_URL` env var is set, use `ioredis`; otherwise fall back to the in-memory Map.

### Acceptance criteria

- [ ] `SessionStore` interface exported
- [ ] `MemorySessionStore` and `RedisSessionStore` implementations
- [ ] Selected automatically based on `REDIS_URL`
- [ ] Existing tests still pass without Redis

---

## Issue #8 — [DOCS] Write x402 flow documentation

**Labels:** `documentation`
**Milestone:** v0.1.0
**Project column:** Todo

### Description

Write `docs/x402-flow.md` explaining the payment flow in detail:

- Step-by-step sequence with JSON examples
- Session lifecycle
- Facilitator vs local verification
- Replay attack surface and mitigations
- Diagram (ASCII or Mermaid)

This doc is what SDF reviewers will read to evaluate protocol correctness.

### Acceptance criteria

- [ ] All 5 flow steps covered with examples
- [ ] ASCII sequence diagram included
- [ ] Local vs facilitator verification section
- [ ] README links to this doc

---

## Issue #9 — [TEST] Unit tests for payment middleware

**Labels:** `testing`
**Milestone:** v0.1.0
**Project column:** Todo

### Description

Write Jest unit tests covering:

- `processPaymentGate()` — missing header → 402 payload
- `processPaymentGate()` — invalid proof → error result
- `processPaymentGate()` — expired session → error result
- `build402Payload()` — correct structure
- `verifyPaymentEnvelope()` — valid/invalid XDR

Mock the facilitator with `axios-mock-adapter` or `jest.mock`.

### File
`src/middleware/__tests__/x402.test.ts`

### Acceptance criteria

- [ ] `npm test` passes with no skipped tests
- [ ] Coverage > 80% on `src/middleware/x402.ts`
- [ ] Tests run in CI (`.github/workflows/ci.yml`)

---

## Issue #10 — [FEAT] HTTP transport + Express adapter

**Labels:** `feature`, `transport`
**Milestone:** v0.2.0
**Project column:** Backlog

### Description

Add HTTP transport support so the MCP server can be accessed over the network (not just stdio).

When `MCP_TRANSPORT=http`:
- Start an Express server on `PORT`
- Mount MCP over HTTP using `@modelcontextprotocol/sdk`'s StreamableHttpServerTransport
- Forward `X-PAYMENT` HTTP header into MCP request metadata
- Mount `GET /health` endpoint

### Acceptance criteria

- [ ] `startHttpServer()` exported from `src/server.ts`
- [ ] `MCP_TRANSPORT=http npm run dev` starts Express on configured `PORT`
- [ ] `GET /health` returns `{ status: "ok", tools: [...names] }`
- [ ] `X-PAYMENT` header flows through to middleware
- [ ] README updated with HTTP transport instructions
