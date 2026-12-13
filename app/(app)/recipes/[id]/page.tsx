import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { rowToRecipe } from "@/lib/types";
import { RecipeActions } from "@/components/RecipeActions";
import { RecipeView } from "@/components/RecipeView";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser();
  const sql = await db();
  const rows = await sql`SELECT title FROM dk_recipes WHERE id = ${id} AND user_id = ${user.id}`;
  return { title: rows[0]?.title ?? "Recipe" };
}

export default async function RecipePage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string }> }) {
  const { id } = await params;
  const { saved } = await searchParams;
  const user = await requireUser();
  const sql = await db();
  const rows = await sql`SELECT * FROM dk_recipes WHERE id = ${id} AND user_id = ${user.id}`;
  if (!rows.length) notFound();
  const r = rowToRecipe(rows[0]);

  return (
    <article className="mx-auto max-w-4xl">
      <div className="no-print mb-3 flex items-center justify-between">
        <Link href="/recipes" className="btn-ghost -ml-3"><ArrowLeft className="h-4 w-4" /> All recipes</Link>
        {saved && <span className="chip bg-mauve-100 text-mauve-700">Saved ✨</span>}
      </div>

      <RecipeView recipe={r} actions={<RecipeActions recipe={r} />} />
    </article>
  );
}
