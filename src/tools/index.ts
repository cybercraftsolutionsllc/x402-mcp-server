/**
 * Example paid tools — replace or extend with your own.
 *
 * Each tool is defined with a single definePaidTool() call.
 * These are registered in src/server.ts.
 */

import { definePaidTool } from "../definePaidTool.js";

const PAY_TO = process.env.STELLAR_PUBLIC_KEY ?? "REPLACE_WITH_YOUR_STELLAR_ADDRESS";

// ─────────────────────────────────────────────
//  Tool 1: Echo (0.001 USDC) — simplest possible paid tool
// ─────────────────────────────────────────────

export const echoTool = definePaidTool<{ message: string }>({
  name: "paid_echo",
  description: "Echoes your message back. Demo of the cheapest possible paid tool.",
  inputSchema: {
    message: {
      type: "string",
      description: "The message to echo",
    },
  },
  priceUSDC: 0.001,
  payTo: PAY_TO,
  handler: async ({ message }) => ({
    content: [{ type: "text", text: `Echo: ${message}` }],
  }),
});

// ─────────────────────────────────────────────
//  Tool 2: Word Count (0.005 USDC)
// ─────────────────────────────────────────────

export const wordCountTool = definePaidTool<{ text: string }>({
  name: "paid_word_count",
  description: "Returns word count, character count, and sentence count of supplied text.",
  inputSchema: {
    text: {
      type: "string",
      description: "Text to analyse",
    },
  },
  priceUSDC: 0.005,
  payTo: PAY_TO,
  handler: async ({ text }) => {
    const words = text.trim().split(/\s+/).filter(Boolean).length;
    const chars = text.length;
    const sentences = (text.match(/[.!?]+/g) ?? []).length;
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify({ words, characters: chars, sentences }, null, 2),
        },
      ],
    };
  },
});

// ─────────────────────────────────────────────
//  Tool 3: Sentiment Stub (0.01 USDC)
//  Replace handler body with a real NLP call (e.g. OpenAI, HuggingFace)
// ─────────────────────────────────────────────

export const sentimentTool = definePaidTool<{ text: string }>({
  name: "paid_sentiment",
  description:
    "Returns a sentiment score (-1.0 negative → +1.0 positive) for the supplied text.",
  inputSchema: {
    text: {
      type: "string",
      description: "Text to score",
    },
  },
  priceUSDC: 0.01,
  payTo: PAY_TO,
  handler: async ({ text }) => {
    // ── Stub: replace with real sentiment model call ──────────────────────────
    const positiveWords = ["good", "great", "love", "excellent", "happy", "stellar"];
    const negativeWords = ["bad", "hate", "terrible", "awful", "sad", "fail"];
    const lower = text.toLowerCase();
    let score = 0;
    for (const w of positiveWords) if (lower.includes(w)) score += 0.2;
    for (const w of negativeWords) if (lower.includes(w)) score -= 0.2;
    score = Math.max(-1, Math.min(1, score));

    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(
            { score, label: score > 0 ? "positive" : score < 0 ? "negative" : "neutral" },
            null,
            2
          ),
        },
      ],
    };
  },
});

/** All registered paid tools — add yours here */
export const ALL_TOOLS = [echoTool, wordCountTool, sentimentTool];
