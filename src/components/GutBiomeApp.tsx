"use client";

import React, { useState } from "react";
import {
  BookOpen,
  Check,
  ExternalLink,
  Leaf,
  Loader2,
  Microscope,
  ShieldCheck,
  Sparkles,
  Sprout,
  Utensils,
} from "lucide-react";
import { MICROBIOME_STRAINS } from "@/data/microbiomeDb";
import type {
  DietMatchResponse,
  DietPreference,
  GutGoal,
  RegionCuisine,
} from "@/types/microbiome";

const GOAL_OPTIONS: Array<{ id: GutGoal; label: string }> = [
  { id: "bloating_relief", label: "Bloating & Gas Relief" },
  { id: "post_antibiotic", label: "Post-Antibiotic Recovery" },
  { id: "blood_sugar", label: "Blood Sugar Balance" },
  { id: "immunity", label: "Immunity & Gut Barrier" },
  { id: "regularity", label: "Smooth Regularity" },
];

const REGIONS: Array<{ id: RegionCuisine; label: string }> = [
  { id: "north_indian", label: "North Indian" },
  { id: "south_indian", label: "South Indian" },
  { id: "gujarati", label: "Gujarati" },
  { id: "global", label: "Global / Western" },
];

const DIETS: Array<{ id: DietPreference; label: string }> = [
  { id: "vegetarian", label: "Vegetarian" },
  { id: "vegan", label: "Vegan" },
  { id: "flexible", label: "Flexible" },
];

export default function GutBiomeApp() {
  const [tab, setTab] = useState<"matcher" | "atlas">("matcher");
  const [goals, setGoals] = useState<GutGoal[]>([
    "bloating_relief",
    "immunity",
  ]);
  const [region, setRegion] = useState<RegionCuisine>("north_indian");
  const [diet, setDiet] = useState<DietPreference>("vegetarian");
  const [customNotes, setCustomNotes] = useState<string>("");

  const [result, setResult] = useState<DietMatchResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  function toggleGoal(goal: GutGoal) {
    setGoals((prev) =>
      prev.includes(goal)
        ? prev.length > 1
          ? prev.filter((g) => g !== goal)
          : prev
        : [...prev, goal]
    );
  }

  async function handleMatch() {
    if (loading) return;
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/match", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ goals, region, diet, customNotes }),
      });

      const data = (await res.json()) as DietMatchResponse & {
        error?: string;
      };
      if (!res.ok || !data.matchedStrains) {
        throw new Error(data.error || "Could not generate microbiome matches.");
      }
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-6xl flex-col px-4 py-6 sm:px-6 lg:px-8">
      {/* Header */}
      <header className="mb-6 flex flex-col gap-4 rounded-2xl border border-emerald-950/80 bg-slate-900/80 p-5 backdrop-blur sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-lime-500/15 text-lime-400 ring-1 ring-lime-500/40">
            <Sprout className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
              GutBiome Match
            </h1>
            <p className="flex items-center gap-1.5 text-xs text-slate-400 sm:text-sm">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              Microbiome Strain &rarr; Regional Prebiotic &amp; Probiotic Diet
              Matcher
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-950 p-1">
          <button
            type="button"
            onClick={() => setTab("matcher")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition sm:text-sm ${
              tab === "matcher"
                ? "bg-lime-400 text-slate-950"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Utensils className="h-4 w-4" />
            Diet Matcher
          </button>
          <button
            type="button"
            onClick={() => setTab("atlas")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition sm:text-sm ${
              tab === "atlas"
                ? "bg-lime-400 text-slate-950"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Microscope className="h-4 w-4" />
            Microbe Atlas
          </button>
        </div>
      </header>

      {error && (
        <div className="mb-5 flex items-center justify-between rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setError(null)}
            className="text-xs font-semibold hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {tab === "matcher" ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: Goal, Region, Diet Controls */}
          <aside className="flex flex-col gap-5 rounded-2xl border border-slate-800 bg-slate-900/70 p-5 lg:col-span-5">
            <div>
              <h2 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-lime-400">
                1. Gut Health Goals
              </h2>
              <div className="flex flex-wrap gap-2">
                {GOAL_OPTIONS.map((g) => {
                  const active = goals.includes(g.id);
                  return (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => toggleGoal(g.id)}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                        active
                          ? "border-lime-400 bg-lime-400/15 text-lime-200"
                          : "border-slate-700 bg-slate-950 text-slate-400 hover:text-white"
                      }`}
                    >
                      {active && <Check className="h-3 w-3 text-lime-400" />}
                      {g.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <h2 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-lime-400">
                2. Everyday Regional Kitchen
              </h2>
              <div className="grid grid-cols-2 gap-2">
                {REGIONS.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setRegion(r.id)}
                    className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                      region === r.id
                        ? "border-lime-400 bg-lime-400/15 text-lime-200"
                        : "border-slate-800 bg-slate-950 text-slate-400 hover:text-white"
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h2 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-lime-400">
                3. Diet Style
              </h2>
              <div className="grid grid-cols-3 gap-2">
                {DIETS.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setDiet(d.id)}
                    className={`rounded-xl border py-2 text-xs font-semibold transition ${
                      diet === d.id
                        ? "border-lime-400 bg-lime-400/15 text-lime-200"
                        : "border-slate-800 bg-slate-950 text-slate-400 hover:text-white"
                    }`}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">
                Optional Notes / Gut Test Findings
              </label>
              <textarea
                value={customNotes}
                onChange={(e) => setCustomNotes(e.target.value)}
                rows={3}
                maxLength={600}
                placeholder="e.g., Finished 5-day amoxicillin course, dairy gives mild gas, prefer affordable hostel/home meals..."
                className="w-full resize-none rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs text-slate-200 placeholder:text-slate-500 focus:border-lime-400 focus:outline-none"
              />
            </div>

            <button
              type="button"
              disabled={loading}
              onClick={() => void handleMatch()}
              className="mt-auto flex w-full items-center justify-center gap-2 rounded-xl bg-lime-400 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-lime-300 disabled:opacity-50"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              {loading ? "Matching Strains & Foods..." : "Match Microbes & Foods"}
            </button>
          </aside>

          {/* Right: Strain Matches + Meal Blueprint + PubMed Evidence */}
          <section className="flex flex-col gap-5 rounded-2xl border border-slate-800 bg-slate-900/70 p-5 lg:col-span-7">
            {!result ? (
              <div className="flex min-h-[380px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-800 bg-slate-950/40 p-8 text-center text-sm text-slate-500">
                <Leaf className="mb-3 h-10 w-10 text-slate-600" />
                <p className="font-medium text-slate-300">
                  Feed your beneficial gut microbes with everyday regional foods
                </p>
                <p className="mt-1 max-w-md text-xs text-slate-500">
                  Pick your health goals and cuisine on the left, then click{" "}
                  <span className="text-lime-400">Match Microbes &amp; Foods</span>{" "}
                  to get strain-specific prebiotics, probiotics, and live PubMed
                  studies.
                </p>
              </div>
            ) : (
              <div className="space-y-5 max-h-[680px] overflow-y-auto pr-1">
                {result.aiNote && (
                  <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
                    {result.aiNote}
                  </div>
                )}

                {/* AI Regional Meal Blueprint */}
                {result.aiMealPlan && (
                  <div className="space-y-3 rounded-2xl border border-lime-500/30 bg-lime-500/5 p-4">
                    <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-lime-300">
                      <Utensils className="h-4 w-4" />
                      Daily Regional Gut-Health Meal Blueprint
                    </h2>
                    <p className="text-xs leading-relaxed text-slate-200 sm:text-sm">
                      {result.aiMealPlan.summary}
                    </p>
                    <div className="grid grid-cols-1 gap-2.5 text-xs sm:grid-cols-2">
                      {[
                        { label: "Breakfast", text: result.aiMealPlan.breakfast },
                        { label: "Lunch", text: result.aiMealPlan.lunch },
                        { label: "Dinner", text: result.aiMealPlan.dinner },
                        {
                          label: "Daily Ferment Boost",
                          text: result.aiMealPlan.fermentBoost,
                        },
                      ].map((meal) => (
                        <div
                          key={meal.label}
                          className="rounded-xl border border-slate-800 bg-slate-950/80 p-3"
                        >
                          <strong className="mb-1 block text-lime-300">
                            {meal.label}
                          </strong>
                          <span className="text-slate-300">{meal.text}</span>
                        </div>
                      ))}
                    </div>
                    <div className="rounded-xl bg-slate-950/70 p-2.5 text-xs text-emerald-200">
                      <strong>7-Day Gentle Ramp-Up: </strong>
                      {result.aiMealPlan.rampUpTip}
                    </div>
                  </div>
                )}

                {/* Matched Bacterial Strains & Regional Foods */}
                <div className="space-y-3">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Matched Gut Bacteria &amp; Fuel Foods
                  </h3>
                  {result.matchedStrains.map(({ strain, matchedFoods, relevanceScore }) => (
                    <div
                      key={strain.id}
                      className="rounded-xl border border-slate-800 bg-slate-950/80 p-4"
                    >
                      <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                        <span className="text-sm font-bold italic text-white">
                          {strain.name}
                        </span>
                        <span className="rounded-full bg-lime-400/15 px-2.5 py-0.5 text-[11px] font-bold text-lime-300">
                          {relevanceScore}% Match &bull; {strain.keyMetabolite}
                        </span>
                      </div>
                      <p className="mb-3 text-xs text-slate-400">{strain.role}</p>

                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {matchedFoods.map((f, i) => (
                          <div
                            key={i}
                            className="rounded-lg border border-slate-800 bg-slate-900/70 p-2.5 text-xs"
                          >
                            <div className="mb-1 flex items-center justify-between gap-2">
                              <span className="font-semibold text-slate-100">
                                {f.name}
                              </span>
                              <span
                                className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-bold ${
                                  f.kind === "Probiotic"
                                    ? "bg-cyan-500/15 text-cyan-300"
                                    : f.kind === "Synbiotic"
                                    ? "bg-violet-500/15 text-violet-300"
                                    : "bg-lime-500/15 text-lime-300"
                                }`}
                              >
                                {f.kind}
                              </span>
                            </div>
                            <span className="text-[11px] text-slate-400">
                              Active: {f.compound}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Live PubMed Research Citations */}
                {result.citations.length > 0 && (
                  <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
                    <h4 className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-cyan-300">
                      <BookOpen className="h-3.5 w-3.5" />
                      Live Peer-Reviewed PubMed Evidence
                    </h4>
                    <div className="space-y-2">
                      {result.citations.map((c) => (
                        <a
                          key={c.pmid}
                          href={c.url}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-start justify-between gap-2 rounded-lg border border-slate-800 bg-slate-900/60 p-2.5 text-xs text-slate-300 transition hover:border-cyan-500/50 hover:text-white"
                        >
                          <div>
                            <div className="font-medium">{c.title}</div>
                            <div className="mt-0.5 text-[11px] text-slate-500">
                              {c.journal} ({c.pubDate}) &bull; PMID: {c.pmid}
                            </div>
                          </div>
                          <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-400" />
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </section>
        </div>
      ) : (
        /* Tab 2: Strain Encyclopedia */
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {MICROBIOME_STRAINS.map((s) => (
            <div
              key={s.id}
              className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5"
            >
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <h2 className="text-base font-bold italic text-white">
                  {s.name}
                </h2>
                <span className="rounded-full bg-lime-400/15 px-2.5 py-0.5 text-[11px] font-semibold text-lime-300">
                  {s.keyMetabolite}
                </span>
              </div>
              <p className="mb-3 text-xs leading-relaxed text-slate-400">
                {s.role}
              </p>
              <div className="mb-3 flex flex-wrap gap-1.5">
                {s.substrates.map((sub) => (
                  <span
                    key={sub}
                    className="rounded-md border border-slate-700 bg-slate-950 px-2 py-0.5 text-[11px] text-slate-300"
                  >
                    {sub}
                  </span>
                ))}
              </div>
              <div className="space-y-1.5 text-xs">
                {s.foods.map((f, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between rounded-lg bg-slate-950/70 px-2.5 py-1.5"
                  >
                    <span className="text-slate-200">{f.name}</span>
                    <span className="text-[10px] font-semibold text-lime-400">
                      {f.kind}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
