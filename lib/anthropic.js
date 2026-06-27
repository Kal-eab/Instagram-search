// ------------------------------------------------------------------
// Server-side Claude helper. Runs only inside Next.js API routes,
// so the API key is never exposed to the browser.
// ------------------------------------------------------------------

import Anthropic from "@anthropic-ai/sdk";

// All Claude API calls in OutreachHQ use this model.
export const CLAUDE_MODEL = "claude-sonnet-4-6";

// =========================================================
// PASTE YOUR ANTHROPIC (CLAUDE) API KEY HERE if you are not
// using a .env.local file. Otherwise leave it as-is and set
// ANTHROPIC_API_KEY in .env.local.
// =========================================================
const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY || "YOUR_ANTHROPIC_API_KEY_HERE";

export function hasAnthropicKey() {
  return (
    !!ANTHROPIC_API_KEY &&
    ANTHROPIC_API_KEY !== "YOUR_ANTHROPIC_API_KEY_HERE" &&
    ANTHROPIC_API_KEY.trim().length > 10
  );
}

export function getClient() {
  return new Anthropic({
    apiKey: ANTHROPIC_API_KEY,
    maxRetries: 3,
    timeout: 120 * 1000,
    fetch: (...args) => globalThis.fetch(...args),
  });
}

// Convenience: run a single-turn message and return the concatenated text.
// Uses streaming so long responses don't drop the connection ("Premature close").
export async function runClaude({ system, prompt, maxTokens = 2000, temperature = 1 }) {
  const client = getClient();
  const stream = client.messages.stream({
    model: CLAUDE_MODEL,
    max_tokens: maxTokens,
    temperature,
    system,
    messages: [{ role: "user", content: prompt }],
  });

  const final = await stream.finalMessage();
  return final.content
    .filter((b) => b.type === "text")
    .map((b) => b.text)
    .join("");
}

// Best-effort extraction of a JSON object from Claude's text output.
export function extractJson(text) {
  if (!text) return null;
  // Try fenced code block first.
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1] : text;
  // Find the outermost {...}.
  const start = candidate.indexOf("{");
  const end = candidate.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) return null;
  const slice = candidate.slice(start, end + 1);
  try {
    return JSON.parse(slice);
  } catch (e) {
    return null;
  }
}
