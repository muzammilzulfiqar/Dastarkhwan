"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { Pencil, Heart, CookingPot, Copy, Printer, Trash2, Share2, Loader2, MoreHorizontal, MessageSquareText } from "lucide-react";
import { ShareDialog } from "./ShareDialog";
import type { Recipe } from "@/lib/types";
import { deleteRecipe, duplicateRecipe, markCooked, toggleFavorite } from "@/app/actions/recipes";

export function RecipeActions({ recipe }: { recipe: Recipe }) {
  const [pending, start] = useTransition();
  const [busy, setBusy] = useState<string | null>(null);
  const [more, setMore] = useState(false);
  const [cookedMsg, setCookedMsg] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);

  const run = (key: string, fn: () => Promise<unknown>) => {
    setBusy(key);
    start(async () => {
      await fn();
      setBusy(null);
    });
  };

  const share = async () => {
    const text =
      `🍽️ ${recipe.title} (for ${recipe.servings} people)\n\n` +
      `Ingredients:\n${recipe.ingredients.map((i) => `• ${[i.quantity, i.unit, i.name].filter(Boolean).join(" ")}${i.note ? ` (${i.note})` : ""}`).join("\n")}\n\n` +
      `Method:\n${recipe.steps.map((s, i) => `${i + 1}. ${s}`).join("\n")}` +
      (recipe.notes ? `\n\nNotes: ${recipe.notes}` : "") +
      `\n\n— from my Dastarkhwan recipe diary 💗`;
    if (navigator.share) {
      try { await navigator.share({ title: recipe.title, text }); } catch { /* cancelled */ }
    } else {
      await navigator.clipboard.writeText(text);
      alert("Recipe copied — paste it in WhatsApp or anywhere!");
    }
  };

  const spin = (k: string) => pending && busy === k;

  return (
    <div className="no-print">
      <div className="flex flex-wrap gap-2">
        <Link href={`/recipes/${recipe.id}/edit`} className="btn-primary"><Pencil className="h-4 w-4" /> Edit</Link>
        <button onClick={() => run("fav", () => toggleFavorite(recipe.id))} className="btn-outline" aria-pressed={recipe.isFavorite}>
          {spin("fav") ? <Loader2 className="h-4 w-4 animate-spin" /> : <Heart className={`h-4 w-4 ${recipe.isFavorite ? "fill-blush-500 text-blush-500" : ""}`} />}
          {recipe.isFavorite ? "Favourited" : "Favourite"}
        </button>
        <button
          onClick={() => run("cook", async () => { await markCooked(recipe.id); setCookedMsg(true); setTimeout(() => setCookedMsg(false), 2500); })}
          className="btn-soft"
        >
          {spin("cook") ? <Loader2 className="h-4 w-4 animate-spin" /> : <CookingPot className="h-4 w-4" />}
          {cookedMsg ? "Yum! Logged 💕" : "I cooked this"}
        </button>
        <button onClick={() => setShareOpen(true)} className="btn-outline"><Share2 className="h-4 w-4" /> Share link</button>
        <button onClick={() => setMore((m) => !m)} className="btn-ghost px-3" aria-label="More actions"><MoreHorizontal className="h-5 w-5" /></button>
      </div>
      {more && (
        <div className="mt-2 flex flex-wrap gap-2">
          <button onClick={share} className="btn-outline"><MessageSquareText className="h-4 w-4" /> Send as text</button>
          <button onClick={() => window.print()} className="btn-outline"><Printer className="h-4 w-4" /> Print</button>
          <button onClick={() => run("dup", () => duplicateRecipe(recipe.id))} className="btn-outline">
            {spin("dup") ? <Loader2 className="h-4 w-4 animate-spin" /> : <Copy className="h-4 w-4" />} Duplicate
          </button>
          <button
            onClick={() => { if (confirm(`Delete “${recipe.title}”? This cannot be undone.`)) run("del", () => deleteRecipe(recipe.id)); }}
            className="btn text-blush-700 ring-1 ring-blush-200 hover:bg-blush-100"
          >
            {spin("del") ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />} Delete
          </button>
        </div>
      )}
      {shareOpen && <ShareDialog items={[{ id: recipe.id, title: recipe.title }]} onClose={() => setShareOpen(false)} />}
    </div>
  );
}
