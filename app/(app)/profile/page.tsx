import { LogOut, Mail, Phone, BookHeart, Heart, CookingPot } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { logout } from "@/app/actions/auth";
import { ProfileForms } from "@/components/ProfileForms";

export const metadata = { title: "Profile" };

export default async function ProfilePage() {
  const user = await requireUser();
  const sql = await db();
  const [stats] = await sql`SELECT count(*)::int AS total,
      count(*) FILTER (WHERE is_favorite)::int AS favs,
      coalesce(sum(times_cooked), 0)::int AS cooked
    FROM dk_recipes WHERE user_id = ${user.id}`;

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div className="card p-6">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-blush-300 to-blush-600 text-2xl font-bold text-white shadow-soft">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold text-blush-900">{user.name}</h1>
            <p className="flex items-center gap-1.5 text-sm text-ink/60">
              {user.email ? <Mail className="h-4 w-4" /> : <Phone className="h-4 w-4" />} {user.email ?? user.phone}
            </p>
          </div>
        </div>
        <div className="mt-5 grid grid-cols-3 gap-3 text-center">
          {[
            { icon: BookHeart, label: "Recipes", value: stats.total },
            { icon: Heart, label: "Favourites", value: stats.favs },
            { icon: CookingPot, label: "Times cooked", value: stats.cooked },
          ].map((s) => (
            <div key={s.label} className="rounded-2xl bg-blush-50 p-3">
              <s.icon className="mx-auto h-5 w-5 text-blush-500" />
              <p className="font-display mt-1 text-2xl font-bold text-blush-800">{s.value}</p>
              <p className="text-xs text-ink/55">{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      <ProfileForms name={user.name} />

      <form action={logout}>
        <button className="btn-outline w-full py-3"><LogOut className="h-4 w-4" /> Log out</button>
      </form>
    </div>
  );
}
