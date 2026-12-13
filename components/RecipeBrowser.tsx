"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Search, Heart, Plus, ChefHat } from "lucide-react";
import type { Recipe } from "@/lib/types";
import { RecipeCard } from "./RecipeCard";

type Sort = "recent" | "az" | "rating" | "cooked";

export function RecipeBrowser({ recipes }: { recipes: Recipe[] }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("All");
  const [favOnly, setFavOnly] = useState(false);
  const [sort, setSort] = useState<Sort>("recent");

  const categories = useMemo(() => {
    const set = new Set(recipes.map((r) => r.category).filter(Boolean));
    return ["All", ...Array.from(set).sort()];
  }, [recipes]);

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const out = recipes.filter((r) => {
      if (favOnly && !r.isFavorite) return false;
      if (cat !== "All" && r.category !== cat) return false;
      if (!needle) return true;
      const hay = [r.title, r.description, r.cuisine, r.category, r.notes, ...r.tags, ...r.ingredients.map((i) => i.name)]
        .join(" ")
        .toLowerCase();
      return hay.includes(needle);
    });
    const sorted = [...out];
    if (sort === "az") sorted.sort((a, b) => a.title.localeCompare(b.title));
    if (sort === "rating") sorted.sort((a, b) => b.rating - a.rating);
    if (sort === "cooked") sorted.sort((a, b) => b.timesCooked - a.timesCooked);
    return sorted;
  }, [recipes, q, cat, favOnly, sort]);

  if (recipes.length === 0) {
    return (
      <div className="card flex flex-col items-center px-6 py-14 text-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-blush-100 text-blush-500">
          <ChefHat className="h-10 w-10" />
        </div>
        <h2 className="font-display mt-4 text-2xl font-bold text-blush-900">Let&apos;s write your first recipe</h2>
        <p className="mt-2 max-w-sm text-ink/65">
          Add the ingredients, steps and your little secrets — and it&apos;s saved forever in your diary.
        </p>
        <Link href="/recipes/new" className="btn-primary mt-6 px-7 py-3"><Plus className="h-4 w-4" /> Add a recipe</Link>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-blush-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="input pl-10"
            placeholder="Search recipes, ingredients, tags…"
          />
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setFavOnly((f) => !f)}
            className={favOnly ? "btn-primary" : "btn-outline"}
            aria-pressed={favOnly}
          >
            <Heart className={`h-4 w-4 ${favOnly ? "fill-current" : ""}`} /> Favourites
          </button>
          <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="input w-auto py-2 text-sm font-semibold">
            <option value="recent">Recently updated</option>
            <option value="az">A → Z</option>
            <option value="rating">Top rated</option>
            <option value="cooked">Most cooked</option>
          </select>
        </div>
      </div>

      <div className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1">
        {categories.map((c) => (
          <button
            key={c}
            onClick={() => setCat(c)}
            className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-bold transition ${
              cat === c ? "bg-blush-600 text-white shadow-soft" : "bg-white/80 text-blush-700 ring-1 ring-blush-100 hover:bg-blush-50"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <p className="py-16 text-center text-ink/60">No recipes match your search. 🍽️</p>
      ) : (
        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((r) => <RecipeCard key={r.id} r={r} />)}
        </div>
      )}
    </div>
  );
}
