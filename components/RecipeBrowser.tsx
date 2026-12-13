"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Search, Heart, Plus, ChefHat, Share2, X, CheckCheck } from "lucide-react";
import type { Recipe } from "@/lib/types";
import { RecipeCard } from "./RecipeCard";
import { ShareDialog } from "./ShareDialog";

type Sort = "recent" | "az" | "rating" | "cooked";

export function RecipeBrowser({ recipes }: { recipes: Recipe[] }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("All");
  const [favOnly, setFavOnly] = useState(false);
  const [sort, setSort] = useState<Sort>("recent");
  const [selecting, setSelecting] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [dialogItems, setDialogItems] = useState<{ id: string; title: string }[] | null>(null);

  const toggle = (id: string) =>
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const stopSelecting = () => {
    setSelecting(false);
    setSelected([]);
  };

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
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => (selecting ? stopSelecting() : setSelecting(true))}
            className={selecting ? "btn-soft" : "btn-outline"}
          >
            {selecting ? <X className="h-4 w-4" /> : <Share2 className="h-4 w-4" />} {selecting ? "Cancel" : "Share"}
          </button>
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

      {selecting && (
        <div className="mt-3 flex flex-wrap items-center gap-2 rounded-2xl bg-mauve-100/70 px-4 py-2.5 text-sm text-mauve-700">
          <span className="font-semibold">Tap the recipes you want to share.</span>
          <button
            onClick={() => {
              const ids = list.map((r) => r.id);
              const all = ids.every((id) => selected.includes(id));
              setSelected(all ? selected.filter((id) => !ids.includes(id)) : Array.from(new Set([...selected, ...ids])));
            }}
            className="ml-auto inline-flex items-center gap-1 font-bold text-blush-700 hover:underline"
          >
            <CheckCheck className="h-4 w-4" />
            {list.length > 0 && list.every((r) => selected.includes(r.id)) ? "Unselect all" : "Select all"}
          </button>
        </div>
      )}

      {list.length === 0 ? (
        <p className="py-16 text-center text-ink/60">No recipes match your search. 🍽️</p>
      ) : (
        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((r) => (
            <RecipeCard key={r.id} r={r} selectable={selecting} selected={selected.includes(r.id)} onToggle={() => toggle(r.id)} />
          ))}
        </div>
      )}

      {selecting && (
        <div className="no-print fixed inset-x-0 bottom-20 z-40 flex justify-center px-4 sm:bottom-6">
          <div className="flex w-full max-w-md items-center gap-3 rounded-full bg-white/95 p-2 pl-5 shadow-soft ring-1 ring-blush-100 backdrop-blur">
            <span className="text-sm font-bold text-blush-800">
              {selected.length} selected
            </span>
            <button
              onClick={() =>
                setDialogItems(
                  selected
                    .map((id) => recipes.find((r) => r.id === id))
                    .filter((r): r is Recipe => !!r)
                    .map((r) => ({ id: r.id, title: r.title }))
                )
              }
              disabled={selected.length === 0}
              className="btn-primary ml-auto"
            >
              <Share2 className="h-4 w-4" /> Share {selected.length > 0 ? selected.length : ""}
            </button>
          </div>
        </div>
      )}

      {dialogItems && <ShareDialog items={dialogItems} onClose={() => setDialogItems(null)} onDone={stopSelecting} />}
    </div>
  );
}
