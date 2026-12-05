export type RegionCuisine =
  | "north_indian"
  | "south_indian"
  | "gujarati"
  | "global";

export type DietPreference = "vegetarian" | "vegan" | "flexible";

export type GutGoal =
  | "bloating_relief"
  | "post_antibiotic"
  | "blood_sugar"
  | "immunity"
  | "regularity";

export interface RegionalFoodItem {
  name: string;
  kind: "Prebiotic" | "Probiotic" | "Synbiotic";
  compound: string;
  regions: RegionCuisine[];
  veganFriendly: boolean;
}

export interface MicrobiomeStrain {
  id: string;
  name: string;
  role: string;
  keyMetabolite: string;
  goals: GutGoal[];
  substrates: string[];
  foods: RegionalFoodItem[];
  pubmedQuery: string;
}

export interface PubMedCitation {
  pmid: string;
  title: string;
  journal: string;
  pubDate: string;
  url: string;
}

export interface DietMatchResponse {
  matchedStrains: Array<{
    strain: MicrobiomeStrain;
    matchedFoods: RegionalFoodItem[];
    relevanceScore: number;
  }>;
  citations: PubMedCitation[];
  aiMealPlan: {
    summary: string;
    breakfast: string;
    lunch: string;
    dinner: string;
    fermentBoost: string;
    rampUpTip: string;
  } | null;
  aiNote?: string;
}
