# GutBiome Match — Microbiome & Gut-Health Diet Matcher

A full-stack **Bioscience & Nutrition** web app built with **Next.js (App Router) + TypeScript + Tailwind CSS**, connecting an open microbiome-nutrition knowledge base, live **NCBI PubMed** research citations, and server-side **Google Gemini**.

## Features
- **Strain-to-Food Matcher (`/api/match`):** Maps gut goals (Bloating Relief, Post-Antibiotic Recovery, Blood Sugar Balance, Immunity, Regularity) to key beneficial microbes (*Faecalibacterium prausnitzii*, *Akkermansia muciniphila*, *Bifidobacterium longum*, *Lactobacillus*, *Roseburia*, *Prevotella*).
- **Regional Everyday Foods:** Filters prebiotic & probiotic matches across **North Indian**, **South Indian**, **Gujarati**, and **Global** kitchens.
- **Live NCBI PubMed Citations (`src/server/pubmed.ts`):** Pulls real peer-reviewed study links (free, no key needed).
- **Regional Meal Blueprint:** Server-side Gemini creates a balanced daily meal plan + gentle 7-day fiber ramp-up tip while keeping `GEMINI_API_KEY` hidden.

## Run Locally
```powershell
copy .env.example .env.local
# Add your GEMINI_API_KEY inside .env.local

npm install
npm run dev
```
Open [http://localhost:3000](http://localhost:3000).

## Deploy to Vercel
1. Push `gutbiome-match` to GitHub.
2. Import into [vercel.com](https://vercel.com), add `GEMINI_API_KEY` in **Environment Variables**, and click **Deploy**.
