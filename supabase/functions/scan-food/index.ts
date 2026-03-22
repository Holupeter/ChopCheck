// supabase/functions/scan-food/index.ts
// Deploy with: supabase functions deploy scan-food

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const ANTHROPIC_API_KEY = Deno.env.get("ANTHROPIC_API_KEY")!;

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const { imageBase64, mediaType } = await req.json();

    if (!imageBase64) {
      return new Response(
        JSON.stringify({ error: "imageBase64 is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Call Claude Vision API
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-opus-4-5",
        max_tokens: 1024,
        messages: [
          {
            role: "user",
            content: [
              {
                type: "image",
                source: {
                  type: "base64",
                  media_type: mediaType || "image/jpeg",
                  data: imageBase64,
                },
              },
              {
                type: "text",
                text: `You are a Nigerian and West African food nutrition expert.

Analyze this food image and respond ONLY with a valid JSON object — no explanation, no markdown, no extra text.

If you can identify the dish, return:
{
  "identified": true,
  "dish_name": "Jollof Rice",
  "local_name": "Jellof" (optional alternate name),
  "confidence": "high" | "medium" | "low",
  "serving_size": "1 plate (350g)",
  "calories": 450,
  "carbohydrates_g": 72,
  "protein_g": 9,
  "fat_g": 11,
  "fiber_g": 3,
  "gi_level": "medium",
  "gi_score": 65,
  "health_note": "High in carbs — diabetics should watch portion size.",
  "common_ingredients": ["long grain rice", "tomatoes", "onions", "palm oil", "spices"]
}

gi_level must be one of: "low" (GI < 55), "medium" (GI 55–70), "high" (GI > 70)

If you cannot identify the dish as Nigerian/African food, return:
{
  "identified": false,
  "message": "Could not identify a Nigerian or African dish in this image."
}`,
              },
            ],
          },
        ],
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Claude API error: ${error}`);
    }

    const claudeData = await response.json();
    const rawText = claudeData.content[0].text.trim();

    // Parse JSON from Claude's response
    let nutrition;
    try {
      nutrition = JSON.parse(rawText);
    } catch {
      // Claude sometimes wraps JSON in backticks — strip them
      const cleaned = rawText.replace(/```json|```/g, "").trim();
      nutrition = JSON.parse(cleaned);
    }

    return new Response(JSON.stringify(nutrition), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
