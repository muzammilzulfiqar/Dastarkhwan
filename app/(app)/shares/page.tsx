import Link from "next/link";
import { Share2 } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { rowToShare } from "@/lib/shares";
import { ShareList } from "@/components/ShareList";

export const metadata = { title: "Shared recipes" };

export default async function SharesPage() {
  const user = await requireUser();
  const sql = await db();
  const [shareRows, recipeRows] = await Promise.all([
    sql`SELECT * FROM dk_shares WHERE user_id = ${user.id} ORDER BY created_at DESC`,
    sql`SELECT id, title FROM dk_recipes WHERE user_id = ${user.id}`,
  ]);
  const titles = Object.fromEntries(recipeRows.map((r) => [r.id as string, r.title as string]));
  const shares = shareRows.map(rowToShare).map((s) => ({
    ...s,
    recipes: s.recipeIds.filter((id) => titles[id]).map((id) => ({ id, title: titles[id] })),
  }));

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-5">
        <p className="font-script text-3xl text-blush-500">with love,</p>
        <h1 className="font-display text-3xl font-bold text-blush-900">Shared recipes</h1>
        <p className="mt-1 text-sm text-ink/60">
          Every link you have shared. Change a PIN or destroy a link anytime — your recipes are never affected.
        </p>
      </div>
      {shares.length === 0 ? (
        <div className="card flex flex-col items-center px-6 py-12 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blush-100 text-blush-500"><Share2 className="h-8 w-8" /></div>
          <h2 className="font-display mt-4 text-xl font-bold text-blush-900">Nothing shared yet</h2>
          <p className="mt-1 max-w-sm text-sm text-ink/65">
            Open <b>My recipes</b>, tap <b>Share</b>, pick one or more recipes and send the link to anyone.
          </p>
          <Link href="/recipes" className="btn-primary mt-5">Go to my recipes</Link>
        </div>
      ) : (
        <ShareList shares={shares} />
      )}
    </div>
  );
}
