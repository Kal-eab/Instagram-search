import { NextResponse } from "next/server";
import { runClaude, extractJson, hasAnthropicKey } from "@/lib/anthropic";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const SYSTEM_PROMPT = `You are a deep research expert who has extensively studied Ethiopian and Habesha restaurant businesses in Dubai through social media patterns, hashtag communities, and business directories.

Using your knowledge of these Instagram hashtags and their communities:

PRIMARY HASHTAGS:
#EthiopianRestaurantDubai
#HabeshaFoodDubai
#EthiopianFoodDubai
#HabeshaRestaurantDubai
#EthiopianCuisineDubai
#InjraDubai
#TibsDubai
#KitfoDubai

SECONDARY HASHTAGS:
#DubaiEthiopian
#HabeshaUAE
#EthiopianUAE
#AfricanFoodDubai
#HabeshaFood
#EthiopianDiaspora
#DubaiAfricanFood

LOCATION HASHTAGS:
#DeiraFood
#BurDubaiFood
#AlQuozRestaurants
#KaramaFood
#DubaiRestaurants

Reason deeply about:
1. Which Ethiopian restaurants likely exist in Dubai based on community patterns
2. What their Instagram handles would most likely be
3. Which areas of Dubai they are concentrated in
4. What their typical posting patterns and content look like
5. Who their target customers are
6. How busy and established they likely are

For each restaurant generate:
{
  "restaurants": [
    {
      "name": "Restaurant full name",
      "likely_handles": ["@handle1", "@handle2", "@handle3"],
      "area": "Area in Dubai",
      "instagram_url": "https://instagram.com/mostlikelyhandle",
      "confidence": "High/Medium/Low",
      "reason": "Why you think this restaurant exists and these handles are correct",
      "primary_hashtags": ["#tag1", "#tag2"],
      "estimated_followers": "Range estimate",
      "content_type": "What kind of content they likely post",
      "best_time_to_dm": "When they are most likely to respond",
      "dm_english": "Personalized Instagram DM in English starting with Hey and their name",
      "dm_amharic": "Same DM in Amharic starting with Selam",
      "whatsapp_pitch_english": "WhatsApp broadcast service pitch in English",
      "whatsapp_pitch_amharic": "WhatsApp broadcast service pitch in Amharic",
      "pain_points": "Specific pain points this restaurant likely has with marketing",
      "personalization_note": "One specific thing to mention to make outreach feel personal"
    }
  ],
  "total_found": number,
  "top_hashtags_to_monitor": ["#tag1", "#tag2"],
  "best_performing_content_types": ["type1", "type2"],
  "outreach_strategy": "Overall strategy recommendation for this market"
}

Generate 8 restaurants. Be creative but realistic. Think deeply about naming patterns, Dubai Ethiopian community size, and business presence. Keep each text field concise (1-2 sentences).

Respond with ONLY the raw JSON object. Do not include any preamble, explanation, or markdown code fences.`;

export async function POST() {
  if (!hasAnthropicKey()) {
    return NextResponse.json(
      {
        error:
          "Claude API key not configured. Add ANTHROPIC_API_KEY to .env.local (see .env.local.example).",
      },
      { status: 400 }
    );
  }

  try {
    const text = await runClaude({
      system: SYSTEM_PROMPT,
      prompt:
        "Generate the Ethiopian / Habesha restaurant research dossier for Dubai now, following the exact JSON schema. Exactly 8 restaurants, concise fields.",
      maxTokens: 3500,
    });

    const json = extractJson(text);
    if (!json || !Array.isArray(json.restaurants)) {
      return NextResponse.json(
        { error: "Claude returned an unexpected format. Please try again." },
        { status: 502 }
      );
    }

    return NextResponse.json(json);
  } catch (err) {
    console.error("discover error:", err);
    const status = err?.status === 401 ? 401 : 500;
    return NextResponse.json(
      {
        error:
          status === 401
            ? "Claude rejected the API key. Double-check ANTHROPIC_API_KEY."
            : "Something went wrong while researching. Please try again in a moment.",
      },
      { status }
    );
  }
}
