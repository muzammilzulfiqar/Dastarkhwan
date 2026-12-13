import Link from "next/link";
import { Clock, Heart, Users, Star, Check } from "lucide-react";
import type { Recipe } from "@/lib/types";
import { LogoMark } from "./Logo";

export function RecipeCard({
  r,
  selectable = false,
  selected = false,
  onToggle,
  href,
}: {
  r: Recipe;
  selectable?: boolean;
  selected?: boolean;
  onToggle?: () => void;
  href?: string;
}) {
  const total = r.prepMinutes + r.cookMinutes;
  const inner = (
    <>
      <div className="relative flex h-24 items-center justify-center overflow-hidden bg-gradient-to-br from-blush-100 via-blush-50 to-mauve-100">
        <LogoMark className="h-14 w-14 opacity-80 transition duration-500 group-hover:scale-110" />
        {selectable && (
          <span
            className={`absolute top-3 left-3 flex h-7 w-7 items-center justify-center rounded-full ring-2 transition ${
              selected ? "bg-blush-600 text-white ring-blush-600" : "bg-white/90 text-transparent ring-blush-300"
            }`}
          >
            <Check className="h-4 w-4" />
          </span>
        )}
        {r.isFavorite && (
          <span className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-blush-500 shadow">
            <Heart className="h-4 w-4 fill-current" />
          </span>
        )}
        {r.category && (
          <span className="absolute bottom-2.5 left-3 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-blush-700 shadow-sm">
            {r.category}
          </span>
        )}
      </div>
      <div className="p-4">
        <h3 className="font-display line-clamp-1 text-lg font-bold text-blush-900">{r.title}</h3>
        {r.description && <p className="mt-0.5 line-clamp-2 text-sm text-ink/60">{r.description}</p>}
        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-ink/55">
          <span className="inline-flex items-center gap-1"><Users className="h-3.5 w-3.5" /> {r.servings}</span>
          {total > 0 && <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {total} min</span>}
          {r.rating > 0 && (
            <span className="inline-flex items-center gap-0.5 text-gold-500">
              <Star className="h-3.5 w-3.5 fill-current" /> {r.rating}
            </span>
          )}
        </div>
      </div>
    </>
  );
  const cls = `card group block overflow-hidden text-left transition hover:-translate-y-0.5 hover:shadow-soft ${
    selected ? "ring-4 ring-blush-300" : ""
  }`;
  if (selectable) {
    return (
      <button type="button" onClick={onToggle} className={cls} aria-pressed={selected}>
        {inner}
      </button>
    );
  }
  return (
    <Link href={href ?? `/recipes/${r.id}`} className={cls}>
      {inner}
    </Link>
  );
}
