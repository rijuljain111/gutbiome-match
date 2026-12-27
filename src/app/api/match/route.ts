import { NextRequest, NextResponse } from "next/server";
import { MICROBIOME_STRAINS } from "@/data/microbiomeDb";
import { callGeminiJson } from "@/server/gemini";
import { fetchPubMedCitations } from "@/server/pubmed";
import { checkRateLimit } from "@/server/rateLimit";
import type {
  DietMatchResponse,
  DietPreference,
  GutGoal,
  RegionCuisine,
} from "@/types/microbiome";

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return req.headers.get("x-real-ip") || "unknown";
}

export async function POST(req: NextRequest) {
  const limit = checkRateLimit(getClientIp(req));
  if (!limit.allowed) {
    return NextResponse.json(
      {
        error: `Rate limit reached. Wait ${limit.retryAfterSeconds}s before trying again.`,
      },
      { status: 429 }
    );
  }

  let body: {
    goals?: GutGoal[];
    region?: RegionCuisine;
    diet?: DietPreference;
    customNotes?: string;
  };

  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const goals: GutGoal[] =
    body.goals && body.goals.length > 0 ? body.goals : ["bloating_relief"];
  const region: RegionCuisine = body.region ?? "north_indian";
  const diet: DietPreference = body.diet ?? "vegetarian";
  const customNotes = (body.customNotes ?? "").trim().slice(0, 600);

  // Rank beneficial strains and filter regional foods
  const ranked = MICROBIOME_STRAINS.map((strain) => {
    const goalMatches = strain.goals.filter((g) => goals.includes(g)).length;
    const regionFoods = strain.foods.filter((f) => {
      const inRegion = f.regions.includes(region);
      const dietOk = diet !== "vegan" || f.veganFriendly;
      return inRegion && dietOk;
    });
    const fallbackFoods =
      regionFoods.length > 0
        ? regionFoods
        : strain.foods.filter((f) => diet !== "vegan" || f.veganFriendly);

    const score = goalMatches * 35 + regionFoods.length * 10;
    return {
      strain,
      matchedFoods: fallbackFoods,
      relevanceScore: Math.min(100, Math.max(25, score)),
    };
  })
    .sort((a, b) => b.relevanceScore - a.relevanceScore)
    .slice(0, 4);

  const topStrain = ranked[0]?.strain;
  const citations = topStrain
    ? await fetchPubMedCitations(topStrain.pubmedQuery, 3)
    : [];

  let aiMealPlan: DietMatchResponse["aiMealPlan"] = null;
  let aiNote: string | undefined;

  const userApiKey = (req.headers.get("x-gemini-api-key") || "").trim();
  const userModel = req.headers.get("x-gemini-model") || undefined;

  if (userApiKey) {
    try {
      const strainContext = ranked.map((r) => ({
        strain: r.strain.name,
        metabolite: r.strain.keyMetabolite,
        foods: r.matchedFoods.map((f) => `${f.name} (${f.kind}: ${f.compound})`),
      }));

      aiMealPlan = await callGeminiJson<
        NonNullable<DietMatchResponse["aiMealPlan"]>
      >({
        apiKey: userApiKey,
        model: userModel,
        systemInstruction: `You are a microbiome nutrition educator.
Design an everyday, affordable, culturally authentic 1-day sample gut-health meal blueprint grounded strictly in the matched regional prebiotic & probiotic foods provided.
Keep it practical (no exotic expensive supplements), and avoid medical diagnoses.
Return ONLY valid JSON with exact keys:
- "summary": 2 sentences explaining which microbes this plan targets and why.
- "breakfast": practical regional breakfast pairing prebiotic + probiotic.
- "lunch": practical regional lunch with whole fiber / resistant starch / fermented side.
- "dinner": lighter gut-friendly dinner.
- "fermentBoost": 1 small daily probiotic/fermented habit.
- "rampUpTip": 1-2 sentences warning how to introduce fiber/ferments gradually over 7 days to avoid temporary gas.`,
        prompt: `Region: ${region}
Diet Preference: ${diet}
Gut Goals: ${goals.join(", ")}
User Notes / Test Findings: ${customNotes || "None provided"}
Matched Microbiome Data: ${JSON.stringify(strainContext)}`,
        temperature: 0.3,
      });
    } catch (err) {
      aiNote =
        err instanceof Error
          ? `Microbiome food matches & PubMed studies loaded, but AI meal plan failed: ${err.message}`
          : "Microbiome food matches loaded; AI meal plan unavailable.";
    }
  } else {
    aiNote =
      "Microbiome strain matches & live PubMed citations loaded! Click 'Add Gemini Key' (bottom-right) to add your own free key for custom regional meal plans.";
  }

  const responsePayload: DietMatchResponse = {
    matchedStrains: ranked,
    citations,
    aiMealPlan,
    aiNote,
  };

  return NextResponse.json(responsePayload);
}
