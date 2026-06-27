import { NextResponse } from "next/server";
import { runClaude, extractJson, hasAnthropicKey } from "@/lib/anthropic";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Standalone WhatsApp message generator (Section 4).
export async function POST(req) {
  if (!hasAnthropicKey()) {
    return NextResponse.json(
      {
        error:
          "Claude API key not configured. Add ANTHROPIC_API_KEY to .env.local (see .env.local.example).",
      },
      { status: 400 }
    );
  }

  let body;
  try {
    body = await req.json();
  } catch (e) {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const { restaurant, owner, area = "", language = "Both" } = body || {};
  if (!restaurant) {
    return NextResponse.json({ error: "Restaurant name is required." }, { status: 400 });
  }

  const system = `You write WhatsApp outreach pitches for a service that helps Ethiopian/Habesha restaurants in Dubai re-engage past customers automatically.

Strict rules for every pitch:
- Maximum 4 sentences.
- English opens with "Hey ${owner || "[owner]"}".
- Amharic opens with "Selam ${owner || "[owner]"}".
- Mention the restaurant name specifically.
- State one concrete benefit (e.g. "bring back 300 past customers automatically every week").
- End with a simple yes or no question.

Return ONLY raw JSON (no markdown, no preamble):
{
  "english": "the English pitch or empty string if not requested",
  "amharic": "the Amharic pitch or empty string if not requested"
}`;

  const wantEnglish = language === "English" || language === "Both";
  const wantAmharic = language === "Amharic" || language === "Both";

  const prompt = `Generate a WhatsApp pitch.
- Restaurant: ${restaurant}
- Owner: ${owner || "(unknown — use a friendly generic opener)"}
- Area in Dubai: ${area || "Dubai"}
- Include English: ${wantEnglish ? "yes" : "no (return empty string for english)"}
- Include Amharic: ${wantAmharic ? "yes" : "no (return empty string for amharic)"}`;

  try {
    const text = await runClaude({ system, prompt, maxTokens: 800 });
    const json = extractJson(text);
    if (!json) {
      return NextResponse.json(
        { error: "Claude returned an unexpected format. Please try again." },
        { status: 502 }
      );
    }
    return NextResponse.json({
      english: wantEnglish ? json.english || "" : "",
      amharic: wantAmharic ? json.amharic || "" : "",
    });
  } catch (err) {
    console.error("whatsapp error:", err);
    const status = err?.status === 401 ? 401 : 500;
    return NextResponse.json(
      {
        error:
          status === 401
            ? "Claude rejected the API key. Double-check ANTHROPIC_API_KEY."
            : "Couldn't generate the pitch. Please try again.",
      },
      { status }
    );
  }
}
