"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db, newId } from "@/lib/db";
import { requireUser } from "@/lib/auth";

const ingredientSchema = z.object({
  quantity: z.string().max(40).default(""),
  unit: z.string().max(40).default(""),
  name: z.string().max(200),
  note: z.string().max(200).optional().default(""),
  section: z.string().max(80).optional().default(""),
});

const recipeSchema = z.object({
  title: z.string().trim().min(1, "Please give your recipe a name").max(200),
  description: z.string().max(2000).default(""),
  category: z.string().max(80).default(""),
  cuisine: z.string().max(80).default(""),
  difficulty: z.string().max(20).default("Easy"),
  prepMinutes: z.coerce.number().int().min(0).max(10000).default(0),
  cookMinutes: z.coerce.number().int().min(0).max(10000).default(0),
  servings: z.coerce.number().int().min(1).max(500).default(4),
  ingredients: z.array(ingredientSchema).max(200),
  steps: z.array(z.string().max(4000)).max(200),
  notes: z.string().max(10000).default(""),
  tags: z.array(z.string().max(40)).max(30).default([]),
  source: z.string().max(300).default(""),
  rating: z.coerce.number().int().min(0).max(5).default(0),
  isFavorite: z.boolean().default(false),
  // data URL of a new photo, "keep" to keep existing, "" to remove
  photo: z.string().max(3_500_000).default("keep"),
});

export type SaveResult = { error?: string } | undefined;

async function savePhoto(userId: string, dataUrl: string): Promise<string | null> {
  const m = dataUrl.match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/);
  if (!m) return null;
  const sql = await db();
  const id = newId("p_");
  await sql`INSERT INTO photos (id, user_id, mime, data) VALUES (${id}, ${userId}, ${m[1]}, ${m[2]})`;
  return id;
}

export async function saveRecipe(recipeId: string | null, input: unknown): Promise<SaveResult> {
  const user = await requireUser();
  const parsed = recipeSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || "Please check the form." };
  }
  const r = parsed.data;
  const ingredients = r.ingredients
    .filter((i) => i.name.trim())
    .map((i) => ({ ...i, name: i.name.trim(), quantity: i.quantity.trim() }));
  const steps = r.steps.map((s) => s.trim()).filter(Boolean);
  const tags = Array.from(new Set(r.tags.map((t) => t.trim().toLowerCase()).filter(Boolean)));

  const sql = await db();
  let id = recipeId;

  try {
    let photoId: string | null | undefined = undefined; // undefined = keep
    if (r.photo && r.photo !== "keep") photoId = await savePhoto(user.id, r.photo);
    else if (r.photo === "") photoId = null;

    if (id) {
      const existing = await sql`SELECT photo_id FROM recipes WHERE id = ${id} AND user_id = ${user.id}`;
      if (!existing.length) return { error: "Recipe not found." };
      const oldPhoto = existing[0].photo_id as string | null;
      const finalPhoto = photoId === undefined ? oldPhoto : photoId;
      await sql`UPDATE recipes SET
        title = ${r.title}, description = ${r.description}, category = ${r.category},
        cuisine = ${r.cuisine}, difficulty = ${r.difficulty}, prep_minutes = ${r.prepMinutes},
        cook_minutes = ${r.cookMinutes}, servings = ${r.servings},
        ingredients = ${JSON.stringify(ingredients)}::jsonb, steps = ${JSON.stringify(steps)}::jsonb,
        notes = ${r.notes}, tags = ${JSON.stringify(tags)}::jsonb, source = ${r.source},
        rating = ${r.rating}, is_favorite = ${r.isFavorite}, photo_id = ${finalPhoto},
        updated_at = now()
        WHERE id = ${id} AND user_id = ${user.id}`;
      if (oldPhoto && oldPhoto !== finalPhoto) {
        await sql`DELETE FROM photos WHERE id = ${oldPhoto} AND user_id = ${user.id}`;
      }
    } else {
      id = newId("r_");
      await sql`INSERT INTO recipes (id, user_id, title, description, category, cuisine, difficulty,
        prep_minutes, cook_minutes, servings, ingredients, steps, notes, tags, source, rating,
        is_favorite, photo_id)
        VALUES (${id}, ${user.id}, ${r.title}, ${r.description}, ${r.category}, ${r.cuisine},
        ${r.difficulty}, ${r.prepMinutes}, ${r.cookMinutes}, ${r.servings},
        ${JSON.stringify(ingredients)}::jsonb, ${JSON.stringify(steps)}::jsonb, ${r.notes},
        ${JSON.stringify(tags)}::jsonb, ${r.source}, ${r.rating}, ${r.isFavorite}, ${photoId ?? null})`;
    }
  } catch (e) {
    console.error(e);
    return { error: "Could not save the recipe. Please try again." };
  }

  revalidatePath("/recipes");
  redirect(`/recipes/${id}?saved=1`);
}

export async function deleteRecipe(recipeId: string) {
  const user = await requireUser();
  const sql = await db();
  const rows = await sql`DELETE FROM recipes WHERE id = ${recipeId} AND user_id = ${user.id} RETURNING photo_id`;
  const photo = rows[0]?.photo_id;
  if (photo) await sql`DELETE FROM photos WHERE id = ${photo} AND user_id = ${user.id}`;
  revalidatePath("/recipes");
  redirect("/recipes");
}

export async function toggleFavorite(recipeId: string) {
  const user = await requireUser();
  const sql = await db();
  await sql`UPDATE recipes SET is_favorite = NOT is_favorite WHERE id = ${recipeId} AND user_id = ${user.id}`;
  revalidatePath("/recipes");
  revalidatePath(`/recipes/${recipeId}`);
}

export async function markCooked(recipeId: string) {
  const user = await requireUser();
  const sql = await db();
  await sql`UPDATE recipes SET times_cooked = times_cooked + 1, last_cooked_at = now()
    WHERE id = ${recipeId} AND user_id = ${user.id}`;
  revalidatePath(`/recipes/${recipeId}`);
  revalidatePath("/recipes");
}

export async function duplicateRecipe(recipeId: string) {
  const user = await requireUser();
  const sql = await db();
  const id = newId("r_");
  const rows = await sql`INSERT INTO recipes (id, user_id, title, description, category, cuisine, difficulty,
      prep_minutes, cook_minutes, servings, ingredients, steps, notes, tags, source, rating, is_favorite)
    SELECT ${id}, user_id, title || ' (copy)', description, category, cuisine, difficulty,
      prep_minutes, cook_minutes, servings, ingredients, steps, notes, tags, source, rating, false
    FROM recipes WHERE id = ${recipeId} AND user_id = ${user.id}
    RETURNING id`;
  if (!rows.length) redirect("/recipes");
  revalidatePath("/recipes");
  redirect(`/recipes/${id}/edit`);
}

/** Saves a scaled copy of a recipe for a different number of people. */
export async function saveScaledCopy(recipeId: string, servings: number, ingredients: unknown) {
  const user = await requireUser();
  const ings = z.array(ingredientSchema).max(200).parse(ingredients);
  const people = z.number().int().min(1).max(500).parse(servings);
  const sql = await db();
  const id = newId("r_");
  const rows = await sql`INSERT INTO recipes (id, user_id, title, description, category, cuisine, difficulty,
      prep_minutes, cook_minutes, servings, ingredients, steps, notes, tags, source, rating, is_favorite, photo_id)
    SELECT ${id}, user_id, title || ' (' || ${people}::text || ' people)', description, category, cuisine, difficulty,
      prep_minutes, cook_minutes, ${people}, ${JSON.stringify(ings)}::jsonb, steps, notes, tags, source, rating, false, NULL
    FROM recipes WHERE id = ${recipeId} AND user_id = ${user.id}
    RETURNING id`;
  if (!rows.length) return { error: "Recipe not found" };
  revalidatePath("/recipes");
  redirect(`/recipes/${id}?saved=1`);
}
