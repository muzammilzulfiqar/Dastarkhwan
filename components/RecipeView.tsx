import type { ReactNode } from "react";
import { Clock, Flame, Users, Star, ChefHat, Globe, CalendarHeart, Link2 } from "lucide-react";
import type { Recipe } from "@/lib/types";
import { LogoMark } from "./Logo";
import { IngredientsPanel } from "./IngredientsPanel";
import { StepsList } from "./StepsList";

/** Full recipe display, used both in the owner's diary and on shared links (readOnly). */
export function RecipeView({ recipe: r, actions, readOnly = false }: { recipe: Recipe; actions?: ReactNode; readOnly?: boolean }) {
  const isUrl = /^https?:\/\//i.test(r.source);
  return (
    <>
      <div className="card overflow-hidden">
        <div className="relative">
          <div className="pointer-events-none absolute -top-10 -right-10 hidden h-48 w-48 items-center justify-center rounded-full bg-gradient-to-br from-blush-100 to-mauve-100 sm:flex">
            <LogoMark className="h-24 w-24 opacity-60" />
          </div>
          <div className="relative flex flex-col p-6 sm:p-8 sm:pr-48">
            <div className="flex flex-wrap gap-2">
              {r.category && <span className="chip">{r.category}</span>}
              {r.cuisine && <span className="chip bg-mauve-100 text-mauve-700"><Globe className="h-3 w-3" /> {r.cuisine}</span>}
              <span className="chip bg-gold-300/40 text-ink/80"><ChefHat className="h-3 w-3" /> {r.difficulty}</span>
            </div>
            <h1 className="font-display mt-3 text-3xl leading-tight font-bold text-blush-900 sm:text-4xl">{r.title}</h1>
            {r.rating > 0 && (
              <div className="mt-2 flex gap-0.5">
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star key={n} className={`h-5 w-5 ${n <= r.rating ? "fill-gold-300 text-gold-500" : "text-blush-200"}`} />
                ))}
              </div>
            )}
            {r.description && <p className="mt-3 text-ink/70">{r.description}</p>}

            <div className="mt-5 grid max-w-lg grid-cols-3 gap-2 text-center">
              <div className="rounded-2xl bg-blush-50 p-3">
                <Clock className="mx-auto h-5 w-5 text-blush-500" />
                <p className="mt-1 text-xs text-ink/55">Prep</p>
                <p className="font-bold">{r.prepMinutes || "–"}{r.prepMinutes ? " min" : ""}</p>
              </div>
              <div className="rounded-2xl bg-blush-50 p-3">
                <Flame className="mx-auto h-5 w-5 text-blush-500" />
                <p className="mt-1 text-xs text-ink/55">Cook</p>
                <p className="font-bold">{r.cookMinutes || "–"}{r.cookMinutes ? " min" : ""}</p>
              </div>
              <div className="rounded-2xl bg-blush-50 p-3">
                <Users className="mx-auto h-5 w-5 text-blush-500" />
                <p className="mt-1 text-xs text-ink/55">Serves</p>
                <p className="font-bold">{r.servings} people</p>
              </div>
            </div>

            {!readOnly && (
            <p className="mt-4 flex items-center gap-1.5 text-xs font-semibold text-ink/50">
              <CalendarHeart className="h-3.5 w-3.5" />
              {r.timesCooked > 0
                ? `Cooked ${r.timesCooked} time${r.timesCooked === 1 ? "" : "s"} · last on ${new Date(r.lastCookedAt!).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}`
                : "Not cooked yet — try it soon!"}
            </p>
            )}

            <div className="mt-auto pt-5">
              {actions}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_1.25fr]">
        <IngredientsPanel recipe={r} readOnly={readOnly} />
        <div className="space-y-5">
          <StepsList steps={r.steps} />
          {r.notes && (
            <section className="card relative overflow-hidden p-6">
              <div className="absolute -top-6 -right-6 h-24 w-24 rounded-full bg-gold-300/30" />
              <h2 className="font-display relative text-xl font-bold text-blush-900">Notes 📝</h2>
              <p className="relative mt-3 whitespace-pre-wrap text-ink/80">{r.notes}</p>
            </section>
          )}
          {(r.tags.length > 0 || r.source) && (
            <section className="card p-6">
              {r.tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {r.tags.map((t) => <span key={t} className="chip">#{t}</span>)}
                </div>
              )}
              {r.source && (
                <p className="mt-3 flex items-center gap-1.5 text-sm text-ink/65">
                  <Link2 className="h-4 w-4" /> Source:{" "}
                  {isUrl ? <a href={r.source} target="_blank" rel="noreferrer" className="font-semibold text-blush-600 underline break-all">{r.source}</a> : <span className="font-semibold">{r.source}</span>}
                </p>
              )}
            </section>
          )}
        </div>
      </div>
    </>
  );
}
