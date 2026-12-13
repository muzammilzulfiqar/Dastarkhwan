import { notFound } from "next/navigation";
import { RecipeForm } from "@/components/RecipeForm";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { rowToRecipe } from "@/lib/types";

export const metadata = { title: "Edit recipe" };

export default async function EditRecipePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser();
  const sql = await db();
  const rows = await sql`SELECT * FROM dk_recipes WHERE id = ${id} AND user_id = ${user.id}`;
  if (!rows.length) notFound();
  const recipe = rowToRecipe(rows[0]);
  return (
    <div>
      <div className="mx-auto mb-5 max-w-3xl">
        <p className="font-script text-3xl text-blush-500">editing</p>
        <h1 className="font-display text-3xl font-bold text-blush-900">{recipe.title}</h1>
      </div>
      <RecipeForm recipe={recipe} />
    </div>
  );
}
