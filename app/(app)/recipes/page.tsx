import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { rowToRecipe } from "@/lib/types";
import { RecipeBrowser } from "@/components/RecipeBrowser";

export const metadata = { title: "My recipes" };

export default async function RecipesPage({ searchParams }: { searchParams: Promise<{ welcome?: string }> }) {
  const user = await requireUser();
  const { welcome } = await searchParams;
  const sql = await db();
  const rows = await sql`SELECT * FROM dk_recipes WHERE user_id = ${user.id} ORDER BY updated_at DESC`;
  const recipes = rows.map(rowToRecipe);
  const hour = new Date().getUTCHours() + 5; // Pakistan time
  const greet = hour % 24 < 12 ? "Good morning" : hour % 24 < 17 ? "Good afternoon" : "Good evening";

  return (
    <div>
      <div className="mb-5">
        <p className="font-script text-3xl text-blush-500">{welcome ? "Welcome" : greet},</p>
        <h1 className="font-display text-3xl font-bold text-blush-900">{user.name} 🌷</h1>
        <p className="mt-1 text-sm text-ink/60">
          {recipes.length === 0
            ? "Your diary is waiting for its first recipe."
            : `${recipes.length} recipe${recipes.length === 1 ? "" : "s"} in your diary`}
        </p>
      </div>
      <RecipeBrowser recipes={recipes} />
    </div>
  );
}
