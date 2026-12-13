"use client";

import { useMemo, useState, useTransition } from "react";
import { Minus, Plus, Loader2, RotateCcw, Copy, Check, Save, Info } from "lucide-react";
import type { Ingredient, Recipe } from "@/lib/types";
import { scaleIngredientsMath } from "@/lib/scale";
import { saveScaledCopy } from "@/app/actions/recipes";

function fmt(i: Ingredient) {
  return [i.quantity, i.unit].filter(Boolean).join(" ");
}

export function IngredientsPanel({ recipe, readOnly = false }: { recipe: Recipe; readOnly?: boolean }) {
  const [people, setPeople] = useState(recipe.servings);
  const [checked, setChecked] = useState<Set<number>>(new Set());
  const [copied, setCopied] = useState(false);
  const [saving, startSaving] = useTransition();

  const scaledMath = useMemo(
    () => scaleIngredientsMath(recipe.ingredients, recipe.servings, people),
    [recipe.ingredients, recipe.servings, people]
  );
  const list = people === recipe.servings ? recipe.ingredients : scaledMath;
  const changed = people !== recipe.servings;

  const setP = (n: number) => {
    const v = Math.max(1, Math.min(500, Math.round(n) || 1));
    setPeople(v);
  };

  const copy = async () => {
    const text =
      `${recipe.title} — for ${people} people\n\n` +
      list.map((i) => `• ${[fmt(i), i.name].filter(Boolean).join(" ")}${i.note ? ` (${i.note})` : ""}`).join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* ignore */
    }
  };

  return (
    <section className="card h-fit p-6 lg:sticky lg:top-20">
      <div className="flex items-baseline justify-between">
        <h2 className="font-display text-xl font-bold text-blush-900">Ingredients</h2>
        <button onClick={copy} className="no-print inline-flex items-center gap-1 text-xs font-bold text-blush-600 hover:underline">
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />} {copied ? "Copied!" : "Copy list"}
        </button>
      </div>

      {/* servings control */}
      <div className="no-print mt-4 rounded-3xl bg-gradient-to-br from-blush-50 to-mauve-100/60 p-4 ring-1 ring-blush-100">
        <p className="text-xs font-bold tracking-wider text-blush-700/80 uppercase">Kitne logon ke liye banana hai?</p>
        <div className="mt-2 flex items-center gap-3">
          <button onClick={() => setP(people - 1)} className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-blush-600 shadow-sm ring-1 ring-blush-100 active:scale-95" aria-label="Fewer people"><Minus className="h-4 w-4" /></button>
          <input
            type="number"
            min={1}
            max={500}
            value={people}
            onChange={(e) => setP(Number(e.target.value))}
            className="w-20 rounded-2xl border border-blush-200 bg-white py-2 text-center text-2xl font-bold text-blush-700 outline-none focus:ring-4 focus:ring-blush-100"
            aria-label="Number of people"
          />
          <button onClick={() => setP(people + 1)} className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-blush-600 shadow-sm ring-1 ring-blush-100 active:scale-95" aria-label="More people"><Plus className="h-4 w-4" /></button>
          <span className="text-sm font-semibold text-ink/60">people</span>
          {changed && (
            <button onClick={() => setPeople(recipe.servings)} className="ml-auto rounded-full p-2 text-blush-500 hover:bg-white" aria-label="Reset" title={`Back to ${recipe.servings}`}>
              <RotateCcw className="h-4 w-4" />
            </button>
          )}
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {[2, 4, 6, 8, 10, 12].filter((n) => n !== people).slice(0, 5).map((n) => (
            <button key={n} onClick={() => setP(n)} className="rounded-full bg-white/80 px-3 py-1 text-xs font-bold text-blush-700 ring-1 ring-blush-100 hover:bg-white">{n}</button>
          ))}
        </div>

        {changed && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <p className="flex flex-1 items-start gap-1.5 text-xs text-ink/60">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              Recalculated from {recipe.servings} → {people} people. Taste and adjust salt &amp; spices.
            </p>
            {!readOnly && <button
              onClick={() => startSaving(async () => { await saveScaledCopy(recipe.id, people, scaledMath); })}
              disabled={saving}
              className="btn-outline px-3 py-1.5 text-xs"
            >
              {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />} Save as new recipe
            </button>}
          </div>
        )}
      </div>

      {list.length === 0 ? (
        <p className="mt-4 text-sm text-ink/55">No ingredients added yet.</p>
      ) : (
        <ul className="mt-4 divide-y divide-blush-100">
          {list.map((ing, i) => {
            const orig = recipe.ingredients[i];
            const diff = changed && orig && fmt(orig) !== fmt(ing);
            const isChecked = checked.has(i);
            return (
              <li key={i}>
                {ing.section && (i === 0 || list[i - 1].section !== ing.section) && (
                  <p className="pt-3 pb-1 text-xs font-bold tracking-wider text-mauve-700 uppercase">{ing.section}</p>
                )}
                <label className="flex cursor-pointer items-start gap-3 py-2.5">
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => setChecked((c) => { const n = new Set(c); if (n.has(i)) n.delete(i); else n.add(i); return n; })}
                    className="mt-1 h-4.5 w-4.5 shrink-0 accent-blush-500"
                  />
                  <span className={`flex-1 ${isChecked ? "text-ink/40 line-through" : ""}`}>
                    {fmt(ing) && <b className={diff ? "text-blush-600" : "text-ink"}>{fmt(ing)} </b>}
                    {ing.name}
                    {diff && <span className="ml-1.5 text-xs text-ink/35 line-through">{fmt(orig)}</span>}
                    {ing.note && <span className="block text-xs text-ink/55">{ing.note}</span>}
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
      )}

    </section>
  );
}
