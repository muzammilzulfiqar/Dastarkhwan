import Link from "next/link";
import { Clock, Heart, Users, Star } from "lucide-react";
import type { Recipe } from "@/lib/types";
import { LogoMark } from "./Logo";

export function RecipeCard({ r }: { r: Recipe }) {
  const total = r.prepMinutes + r.cookMinutes;
  return (
    <Link href={`/recipes/${r.id}`} className="card group overflow-hidden transition hover:-translate-y-0.5 hover:shadow-soft">
      <div className="relative aspect-[4/3] overflow-hidden bg-gradient-to-br from-blush-100 via-blush-50 to-mauve-100">
        {r.photoId ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={`/api/photo/${r.photoId}`} alt={r.title} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" loading="lazy" />
        ) : (
          <div className="flex h-full items-center justify-center">
            <LogoMark className="h-16 w-16 opacity-70" />
          </div>
        )}
        {r.isFavorite && (
          <span className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-blush-500 shadow">
            <Heart className="h-4 w-4 fill-current" />
          </span>
        )}
        {r.category && (
          <span className="absolute bottom-3 left-3 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-blush-700 shadow-sm">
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
    </Link>
  );
}
