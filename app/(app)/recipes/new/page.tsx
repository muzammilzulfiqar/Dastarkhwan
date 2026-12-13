import { RecipeForm } from "@/components/RecipeForm";

export const metadata = { title: "New recipe" };

export default function NewRecipePage() {
  return (
    <div>
      <div className="mx-auto mb-5 max-w-3xl">
        <p className="font-script text-3xl text-blush-500">a new page in your diary</p>
        <h1 className="font-display text-3xl font-bold text-blush-900">New recipe</h1>
      </div>
      <RecipeForm />
    </div>
  );
}
