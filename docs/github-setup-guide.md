# GitHub Setup + Stellar Drips Submission Guide

Complete, no-missing-steps guide to:
1. Create a GitHub organisation
2. Push the project to the org
3. Set up the 10-issue pipeline
4. Make it submission-ready for Stellar Drips Waves

---

## PART 1 — Create a GitHub Organisation

**Step 1.** Open https://github.com and sign in to your personal account.

**Step 2.** Click your profile avatar (top-right) → **"Your organizations"** → **"New organization"**.

**Step 3.** Choose the **Free** plan → click "Create a free organization".

**Step 4.** Fill in:
- **Organization account name** — something professional and Stellar-adjacent, e.g. `stellar-agent-tools` or `x402-labs`. This becomes your GitHub org URL: `github.com/YOUR_ORG`.
- **Contact email** — your email.
- **Belongs to** — select "My personal account".

**Step 5.** Complete the CAPTCHA → click **"Next"**.

**Step 6.** Skip the "Invite members" screen → click **"Complete setup"**.

Your organisation is now live at `https://github.com/YOUR_ORG`.

---

## PART 2 — Push the Project to the Organisation

**Step 7.** Create the repository inside the org:
- Go to `https://github.com/YOUR_ORG`
- Click **"New repository"** (green button, or the **+** icon).
- **Repository name:** `x402-mcp-server`
- **Description:** `Monetized MCP Tool Server for AI Agents on Stellar — drop-in template for paid tools via x402 + USDC`
- **Visibility:** Public ← **must be public for Drips**
- Leave "Initialize this repository" **unchecked** (you already have files)
- Click **"Create repository"**

**Step 8.** On your local machine, open a terminal in the `x402-mcp-server` folder (the unzipped project).

**Step 9.** Initialize git and make the first commit:
```bash
git init
git add .
git commit -m "feat: initial x402-mcp-server implementation"
```

**Step 10.** Connect to the GitHub repo and push:
```bash
git remote add origin https://github.com/YOUR_ORG/x402-mcp-server.git
git branch -M main
git push -u origin main
```

Replace `YOUR_ORG` with your actual organization name.

**Step 11.** Verify: open `https://github.com/YOUR_ORG/x402-mcp-server` — you should see all files.

---

## PART 3 — Set Up Repository Settings (Drips-readiness)

**Step 12.** Go to the repo → **Settings** tab → **General**:
- Make sure the repository is **Public**
- Add topics (helps discoverability): click the gear icon next to "Topics" on the main repo page and add: `stellar`, `x402`, `mcp`, `ai-agents`, `usdc`, `typescript`, `model-context-protocol`

**Step 13.** Still in Settings → **Pages**: leave disabled (we're not deploying anything).

**Step 14.** Go to **Settings** → **Collaborators and teams**:
- If you have teammates, add them here with "Write" access.

---

## PART 4 — Create the Project Pipeline (GitHub Projects)

**Step 15.** Go to the **"Projects"** tab on your org page: `https://github.com/orgs/YOUR_ORG/projects`

**Step 16.** Click **"New project"** → choose **"Board"** layout → name it **"x402-mcp-server Roadmap"** → click **"Create project"**.

**Step 17.** You'll see a default board. Rename the columns to match the development pipeline:
- Hover over "Todo" → click **"..."** → **"Edit"** — keep as **"Todo"**
- Hover over "In progress" → rename to **"In Progress"**
- Add a new column: click **"+ Add column"** → name it **"Backlog"** → add it to the left of "Todo"
- Add another column: click **"+ Add column"** → name it **"Done"** → add it to the right of "In Progress"

Final column order: `Backlog` → `Todo` → `In Progress` → `Done`

**Step 18.** Go to **Project Settings** (gear icon, top-right of the project board) → **"Manage access"** → grant access to your `x402-mcp-server` repository by clicking "Add repository".

---

## PART 5 — Create the 10 Issues

Go to `https://github.com/YOUR_ORG/x402-mcp-server/issues`.

**Step 19.** First, create the Labels you'll need:
- Click **"Labels"** → **"New label"** for each:
  - `core` — color `#0075ca`
  - `dx` — color `#e4e669`
  - `infra` — color `#d93f0b`
  - `tools` — color `#0e8a16`
  - `security` — color `#b60205`
  - `documentation` — color `#cfd3d7`
  - `testing` — color `#f9d0c4`
  - `feature` — color `#a2eeef`
  - `transport` — color `#bfd4f2`
  - `scalability` — color `#fef2c0`
  - `good-first-issue` — color `#7057ff`

**Step 20.** Create the Milestone:
- Click **"Milestones"** → **"New milestone"**
- Title: `v0.1.0` — Due date: 3 weeks from today → **"Create milestone"**
- Create a second milestone: `v0.2.0` — Due date: 6 weeks from today

Now create each issue. For each one: click **"New issue"** → fill in Title, Body, Labels, Milestone → **"Submit new issue"** → then add it to the project board.

---

### Issue 1 — [CORE] Implement x402 middleware payment gate

**Title:** `[CORE] Implement x402 middleware payment gate`

**Body:**
```
Implement the core x402 payment middleware in `src/middleware/x402.ts`.

The middleware must:
- Generate a `PaymentSession` and return a `X402PaymentRequired` payload when no payment header is present
- Verify `PaymentProof` against the x402 facilitator endpoint
- Fall back to local Stellar SDK verification when `X402_FACILITATOR_URL` is unset
- Delete sessions after single use to prevent replay attacks

## Acceptance criteria
- [ ] `processPaymentGate()` exported from `src/middleware/x402.ts`
- [ ] Returns `isError: true` with x402 JSON on missing payment
- [ ] Calls facilitator `/verify` and returns tool result on valid payment
- [ ] Session expires after 5 minutes
- [ ] Unit tests pass
```

**Labels:** `core`
**Milestone:** `v0.1.0`
**Project column:** In Progress

---

### Issue 2 — [CORE] Build `definePaidTool()` helper

**Title:** `[CORE] Build definePaidTool() one-liner helper`

**Body:**
```
Implement `definePaidTool()` in `src/definePaidTool.ts`.

A developer should be able to monetize any MCP tool with one call:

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

## Acceptance criteria
- [ ] Generic over `TInput` so handlers get typed input
- [ ] Prepends `[X USDC/call]` to description for agent discoverability
- [ ] Exposes `call(input, paymentHeader?)` function
- [ ] Works end-to-end with a stdio MCP client
```

**Labels:** `core`, `dx`
**Milestone:** `v0.1.0`
**Project column:** In Progress

---

### Issue 3 — [INFRA] MCP server wiring and tool registration

**Title:** `[INFRA] MCP server wiring and tool registration`

**Body:**
```
Wire all paid tools into the MCP SDK in `src/server.ts`.

Tasks:
- Dynamically build Zod schemas from `inputSchema.properties`
- Register each `PaidTool` with `server.tool()`
- Extract `X-PAYMENT` from MCP request metadata and pass to `tool.call()`
- Export `startStdioServer()` for stdio transport

## Acceptance criteria
- [ ] All tools in `ALL_TOOLS` registered automatically
- [ ] Schema builder handles string, number, boolean, array types
- [ ] `X-PAYMENT` header forwarded correctly through MCP metadata
- [ ] Server starts cleanly with `npm run dev`
```

**Labels:** `infra`
**Milestone:** `v0.1.0`
**Project column:** In Progress

---

### Issue 4 — [TOOLS] Add three example paid tools

**Title:** `[TOOLS] Add three example paid tools`

**Body:**
```
Add three example tools to `src/tools/index.ts`:

1. **`paid_echo`** — 0.001 USDC
2. **`paid_word_count`** — 0.005 USDC
3. **`paid_sentiment`** — 0.01 USDC (stub, ready for NLP integration)

All three must read `payTo` from `process.env.STELLAR_PUBLIC_KEY`.

## Acceptance criteria
- [ ] Three tools exported and in `ALL_TOOLS`
- [ ] Each has a distinct price and clear description
- [ ] `paid_sentiment` has a comment for NLP integration point
- [ ] README documents all three

Good first issue for contributors!
```

**Labels:** `tools`, `good-first-issue`
**Milestone:** `v0.1.0`
**Project column:** Todo

---

### Issue 5 — [DX] Write reference agent client example

**Title:** `[DX] Write reference agent client example`

**Body:**
```
Create `examples/agent-client.ts` showing the full x402 payment cycle:

1. Call tool → get 402 response
2. Parse 402 payload
3. Route payment through facilitator
4. Retry with `X-PAYMENT` header
5. Receive tool result

## Acceptance criteria
- [ ] Runnable with `npx tsx examples/agent-client.ts`
- [ ] Every step has explanatory comments
- [ ] `AGENT_STELLAR_SECRET` security warning included
- [ ] README links to this file
```

**Labels:** `dx`, `documentation`
**Milestone:** `v0.1.0`
**Project column:** Todo

---

### Issue 6 — [SECURITY] Replay attack prevention

**Title:** `[SECURITY] Replay attack prevention for payment sessions`

**Body:**
```
Add belt-and-suspenders replay prevention:

- [ ] Sessions deleted immediately after successful verification ✅ (done)
- [ ] Add `usedProofs` Set storing seen `txHash` values
- [ ] Reject any proof whose `txHash` has already been seen
- [ ] Document TTL behavior and replay window in `docs/x402-flow.md`

Note: The facilitator is the primary replay-prevention mechanism. This adds a local check.
```

**Labels:** `security`
**Milestone:** `v0.2.0`
**Project column:** Todo

---

### Issue 7 — [INFRA] Redis-backed session store

**Title:** `[INFRA] Redis-backed session store for multi-instance deployments`

**Body:**
```
The in-memory Map session store breaks with multiple server instances.

Add an optional Redis adapter behind a `SessionStore` interface:

```typescript
export interface SessionStore {
  get(id: string): Promise<PaymentSession | null>;
  set(id: string, session: PaymentSession, ttlMs: number): Promise<void>;
  delete(id: string): Promise<void>;
}
```

When `REDIS_URL` env var is set, use `ioredis`; otherwise fall back to in-memory Map.

## Acceptance criteria
- [ ] `SessionStore` interface exported from `src/middleware/sessionStore.ts`
- [ ] `MemorySessionStore` and `RedisSessionStore` implementations
- [ ] Selected automatically based on `REDIS_URL`
- [ ] Existing tests still pass without Redis
```

**Labels:** `infra`, `scalability`
**Milestone:** `v0.2.0`
**Project column:** Backlog

---

### Issue 8 — [DOCS] x402 flow documentation

**Title:** `[DOCS] Write x402 payment flow documentation`

**Body:**
```
Write `docs/x402-flow.md` covering:

- Step-by-step sequence with JSON examples
- Session lifecycle diagram
- Facilitator vs local verification
- Replay attack surface and mitigations

This is what SDF reviewers will read to evaluate protocol correctness.

## Acceptance criteria
- [ ] All 5 flow steps covered with examples
- [ ] ASCII or Mermaid sequence diagram
- [ ] Local vs facilitator verification section explained
- [ ] README links to this doc
```

**Labels:** `documentation`
**Milestone:** `v0.1.0`
**Project column:** Todo

---

### Issue 9 — [TEST] Unit tests for payment middleware

**Title:** `[TEST] Unit tests for x402 payment middleware`

**Body:**
```
Write Jest unit tests in `src/middleware/__tests__/x402.test.ts`:

- `processPaymentGate()` — missing header → 402 payload returned
- `processPaymentGate()` — invalid proof → error result
- `processPaymentGate()` — expired session → error result
- `build402Payload()` — correct structure
- `verifyPaymentEnvelope()` — valid / invalid XDR

Mock the facilitator with `jest.mock` or `axios-mock-adapter`.

## Acceptance criteria
- [ ] `npm test` passes with no skipped tests
- [ ] Coverage > 80% on `src/middleware/x402.ts`
- [ ] Tests run in CI (`.github/workflows/ci.yml`)
```

**Labels:** `testing`
**Milestone:** `v0.1.0`
**Project column:** Todo

---

### Issue 10 — [FEAT] HTTP transport + Express adapter

**Title:** `[FEAT] HTTP transport and Express adapter`

**Body:**
```
Add HTTP transport so the server is accessible over the network (not just stdio).

When `MCP_TRANSPORT=http`:
- Start Express on `PORT`
- Mount MCP via `StreamableHttpServerTransport`
- Forward `X-PAYMENT` HTTP header into MCP metadata
- Expose `GET /health` endpoint

## Acceptance criteria
- [ ] `startHttpServer()` exported from `src/server.ts`
- [ ] `MCP_TRANSPORT=http npm run dev` starts on configured `PORT`
- [ ] `GET /health` returns `{ status: "ok", tools: [...] }`
- [ ] `X-PAYMENT` header flows through to middleware
- [ ] README updated with HTTP transport instructions
```

**Labels:** `feature`, `transport`
**Milestone:** `v0.2.0`
**Project column:** Backlog

---

## PART 6 — Add Issues to the Pipeline Board

**Step 21.** For each issue you just created:
- Open the issue
- On the right sidebar, click **"Projects"** → select **"x402-mcp-server Roadmap"**
- Then drag the issue card to the correct column on the board (In Progress / Todo / Backlog)

Column assignments:
| Issue | Column |
|-------|--------|
| #1 Middleware | In Progress |
| #2 definePaidTool | In Progress |
| #3 Server wiring | In Progress |
| #4 Example tools | Todo |
| #5 Agent client | Todo |
| #6 Replay prevention | Todo |
| #7 Redis store | Backlog |
| #8 Flow docs | Todo |
| #9 Unit tests | Todo |
| #10 HTTP transport | Backlog |

---

## PART 7 — Final Repository Polish

**Step 22.** Add a repository description and website:
- Go to the repo main page → click the gear icon next to "About" (top-right of the file list)
- Description: `Monetized MCP Tool Server for AI Agents on Stellar — drop-in template for paid tools via x402 + USDC`
- Website: leave blank or add your org's site
- Topics: `stellar`, `x402`, `mcp`, `ai-agents`, `usdc`, `typescript`

**Step 23.** Pin the project board:
- Go to `https://github.com/YOUR_ORG/x402-mcp-server/projects`
- The board should be visible — this shows active development to Drips reviewers.

**Step 24.** Make sure `main` is the default branch (it should be already):
- Settings → General → Default branch = `main`

---

## PART 8 — Stellar Drips Submission Checklist

Before submitting to Stellar Drips Waves, verify all of the following:

- [ ] Repository is **Public** on GitHub
- [ ] `README.md` exists with clear description, architecture diagram, and setup instructions
- [ ] `LICENSE` file present (MIT)
- [ ] At least one commit on `main` with working code
- [ ] 10 GitHub Issues created with labels and milestones
- [ ] Project board (pipeline) set up with issues in correct columns
- [ ] `CONTRIBUTING.md` present
- [ ] CI workflow (`.github/workflows/ci.yml`) passing ✅
- [ ] Repository is under a GitHub **Organisation** (not personal account)
- [ ] Topics include `stellar` and `x402`
- [ ] No secrets or `.env` files committed (`.gitignore` covers this)

Once all boxes are checked, submit the repository URL to the Stellar Drips Wave application form.

---

## Quick Reference: What Goes Where

```
YOUR_ORG/x402-mcp-server
├── src/                    ← all TypeScript source
│   ├── index.ts            ← entry point
│   ├── server.ts           ← MCP server + tool registration
│   ├── definePaidTool.ts   ← the one-liner API
│   ├── types.ts            ← shared types
│   ├── middleware/
│   │   └── x402.ts         ← payment gate
│   ├── tools/
│   │   └── index.ts        ← example paid tools
│   └── utils/
│       ├── stellar.ts      ← Stellar SDK helpers
│       └── logger.ts       ← structured JSON logger
├── examples/
│   └── agent-client.ts     ← reference agent demo
├── docs/
│   ├── x402-flow.md        ← protocol flow reference
│   └── github-issues.md    ← this file's source
├── .github/
│   ├── workflows/ci.yml    ← GitHub Actions CI
│   └── ISSUE_TEMPLATE/     ← bug + feature templates
├── .env.example
├── .gitignore
├── package.json
├── tsconfig.json
├── README.md
├── CONTRIBUTING.md
└── LICENSE
```
