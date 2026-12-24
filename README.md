# GutBiome Match — Microbiome & Gut-Health Diet Matcher

[![Live App](https://img.shields.io/badge/Live%20Demo-gutbiome--match.vercel.app-22c55e?style=for-the-badge&logo=vercel&logoColor=white)](https://gutbiome-match.vercel.app)

> **Live App:** [https://gutbiome-match.vercel.app](https://gutbiome-match.vercel.app)

**GutBiome Match** connects gut-health goals, regional cuisine, and dietary preferences to beneficial human gut bacteria, their short-chain fatty acid (SCFA) metabolites, everyday prebiotic/probiotic/synbiotic foods, **live NCBI PubMed research citations**, and optional Gemini 1-day meal blueprints. Strain matching and live PubMed citations work **without any API key**.

---

## Scientific Basis & Matching Algorithm

### 1. Curated Microbiome Knowledge Base (`src/data/microbiomeDb.ts`)
Models **6 well-studied beneficial taxa** mapped to **23 everyday regional foods** (`22` vegan-friendly; `1` vegetarian-only dairy ferment, *Homemade fresh Dahi / Jeera Chaas*):

| Microbe | Primary Metabolites | Target Goals | Key Prebiotic / Substrate Classes |
| --- | --- | --- | --- |
| *Faecalibacterium prausnitzii* | Butyrate (SCFA) | Immunity, Bloating Relief, Regularity | Inulin, Pectin, Resistant Starch |
| *Akkermansia muciniphila* | Propionate & Mucin-layer turnover | Blood Sugar, Immunity | Polyphenols, Ellagitannins, Catechins |
| *Bifidobacterium longum* | Acetate & Lactate | Post-Antibiotic, Immunity, Bloating Relief | GOS, Inulin, Live Ferments |
| *Lactobacillus acidophilus & rhamnosus* | Lactic Acid & Bacteriocins | Post-Antibiotic, Bloating Relief, Immunity | Fermented Vegetables, Cultured Ferments |
| *Roseburia intestinalis* | Butyrate (SCFA) | Regularity, Blood Sugar | Arabinoxylan, Beta-glucans, Psyllium |
| *Prevotella copri* | Succinate & Propionate | Blood Sugar, Regularity | Plant Polysaccharides, Legume Fibers |

Supported dimensions:
- **5 Goals:** `bloating_relief`, `post_antibiotic`, `blood_sugar`, `immunity`, `regularity`.
- **4 Regional Cuisines:** `north_indian`, `south_indian`, `gujarati`, `global`.
- **3 Diet Flags:** `vegetarian`, `vegan`, `flexible` *(note: all 23 curated foods are vegetarian, so `vegan` specifically filters out Dahi/Chaas)*.

### 2. Relevance Scoring Formula (`src/app/api/match/route.ts`)
Each strain is scored deterministically against the user's selected goals and regional cuisine:

$$\text{goalMatches} = |\text{strain.goals} \cap \text{requestedGoals}|$$
$$\text{score} = \min\!\left(100,\; \max\!\left(25,\; 35 \cdot \text{goalMatches} + 10 \cdot |\text{regionFoods}|\right)\right)$$

- Strains are ranked descending and the **top 4** are returned.
- If a region has zero dietary-compatible entries for a strain, `matchedFoods` gracefully falls back to compatible foods from other cuisines so practical recommendations still appear.

### 3. Live NCBI PubMed Literature Retrieval (`src/server/pubmed.ts`)
No static mock citations: for the **#1 ranked strain**, the server executes a live two-step **NCBI E-utilities** pipeline (`6 s` timeout each, no key required):
1. `esearch.fcgi?db=pubmed&term=<pubmedQuery>&retmax=3&sort=relevance&retmode=json`
2. `esummary.fcgi?db=pubmed&id=<pmids>&retmode=json`

Returns up to **3** peer-reviewed papers with `PMID`, title, journal, publication date, and direct `https://pubmed.ncbi.nlm.nih.gov/<pmid>/` links (silently returns `[]` if PubMed is unreachable).

### 4. Optional Gemini 1-Day Meal Blueprint (`src/server/gemini.ts`)
When `GEMINI_API_KEY` is configured (`server-only`, default `gemini-3.5-flash-lite`, `temperature: 0.3`), Gemini synthesizes a grounded 1-day plan (`{ summary, breakfast, lunch, dinner, fermentBoost, rampUpTip }`) constrained to the matched foods and `customNotes` (`≤ 600` chars). If unset or unavailable, strain scores, food lists, and live PubMed citations still render cleanly.

---

## Features & Tech Stack

- **Two UI Tabs (`GutBiomeApp.tsx`):** interactive **Diet Matcher** + browsable **Microbe Atlas** encyclopedia.
- **Framework:** Next.js `15` (App Router), React `19`, TypeScript `5.8`, Tailwind CSS, Lucide React.
- **Rate Limit:** `25` requests / `60 s` per IP (in-memory per serverless instance).
- **Route:** `POST /api/match` (no database required).

---

## Environment Variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `GEMINI_API_KEY` | Optional | Generates 1-day personalized meal blueprint (matching + PubMed work without it) |
| `GEMINI_MODEL` | Optional | Overrides default model (`gemini-3.5-flash-lite`) |

---

## Run Locally

```bash
npm install
# Optional: copy .env.example to .env.local and add GEMINI_API_KEY
npm run dev
```

Build & lint: `npm run build && npm run start && npm run lint`.

---

## Disclaimer

Educational nutrition and microbiome research tool only—not personalized medical or clinical dietary advice.

## Author

Built by **Rijul Jain** · Computer Science & Bioscience, Uka Tarsadia University, Bardoli  
Portfolio: [https://rijul-jain.vercel.app](https://rijul-jain.vercel.app)
