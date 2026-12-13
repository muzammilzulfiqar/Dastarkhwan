import { generateText, Output } from "ai";
import { z } from "zod";
import { getUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { rowToRecipe } from "@/lib/types";
import { scaleIngredientsMath } from "@/lib/scale";

export const maxDuration = 60;

const bodySchema = z.object({
  recipeId: z.string(),
  servings: z.number().int().min(1).max(500),
});

const outputSchema = z.object({
  ingredients: z.array(
    z.object({
      quantity: z.string().describe("Scaled amount, e.g. '2', '1 1/2', '750'. Empty if not measurable."),
      unit: z.string().describe("Unit, e.g. g, kg, cup, tbsp, tsp, piece. Keep the original unit unless a bigger/smaller unit is clearly more practical."),
      name: z.string().describe("Ingredient name, unchanged"),
      note: z.string().describe("Original note, plus a short tip if you adjusted non-linearly (e.g. 'spices scaled a little less — taste and adjust'). Empty if none."),
      section: z.string().describe("Original section, unchanged"),
    })
  ),
  tips: z.array(z.string()).describe("2-4 short, practical tips for cooking this recipe at the new quantity: pot size, cooking time, salt/spice caution, oil, water for rice, etc."),
});

export async function POST(req: Request) {
  const user = await getUser();
  if (!user) return Response.json({ error: "Please log in again." }, { status: 401 });

  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Invalid request" }, { status: 400 });

  const sql = await db();
  const rows = await sql`SELECT * FROM recipes WHERE id = ${parsed.data.recipeId} AND user_id = ${user.id}`;
  if (!rows.length) return Response.json({ error: "Recipe not found" }, { status: 404 });
  const recipe = rowToRecipe(rows[0]);
  const target = parsed.data.servings;

  try {
    const { output } = await generateText({
      model: process.env.AI_MODEL || "anthropic/claude-haiku-5.5",
      output: Output.object({ schema: outputSchema }),
      system:
        "You are an expert home cook, especially of Pakistani, Indian and South Asian food, helping scale recipes for a different number of people. " +
        "Scale every ingredient from the original servings to the target servings. Main ingredients (meat, rice, flour, vegetables, dairy) scale proportionally. " +
        "Salt, strong spices (red chilli, garam masala, cloves, cinnamon), baking soda/powder, yeast, and cooking oil/ghee should scale slightly less than linearly when going up a lot (and a bit more than linearly when going down), and you must mention this in the note. " +
        "Round to amounts that are practical in a home kitchen (e.g. 1 1/2 cups, 750 g, 3 eggs — never 2.67 eggs; whole items like eggs, onions, tomatoes, green chillies round to whole numbers). " +
        "Convert to a more practical unit when quantities get large or small (e.g. 1200 g → 1.2 kg, 24 tsp → 1/2 cup). " +
        "Keep the same order, names and sections. Keep non-measurable items like 'to taste' as is. Write in simple English (Roman Urdu words for ingredients are fine if the original uses them).",
      prompt: JSON.stringify({
        recipe: recipe.title,
        category: recipe.category,
        originalServings: recipe.servings,
        targetServings: target,
        ingredients: recipe.ingredients,
      }),
    });
    if (!output || output.ingredients.length === 0) throw new Error("empty output");
    return Response.json({ ingredients: output.ingredients, tips: output.tips, source: "ai" });
  } catch (e) {
    console.error("AI scaling failed, using math fallback:", e);
    return Response.json({
      ingredients: scaleIngredientsMath(recipe.ingredients, recipe.servings, target),
      tips: ["AI is busy right now, so these amounts were calculated proportionally. Go a little easy on salt and spices, then taste and adjust."],
      source: "math",
    });
  }
}
