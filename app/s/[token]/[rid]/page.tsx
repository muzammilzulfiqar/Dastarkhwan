import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { RecipeView } from "@/components/RecipeView";
import { SharedMessage, SharedShell } from "@/components/SharedShell";
import { loadShared } from "@/lib/sharedAccess";

export const metadata: Metadata = {
  title: "Shared recipe",
  robots: { index: false, follow: false },
};

export default async function SharedRecipePage({ params }: { params: Promise<{ token: string; rid: string }> }) {
  const { token, rid } = await params;
  const access = await loadShared(token);
  if (access.state !== "open") redirect(`/s/${token}`);

  const recipe = access.recipes.find((r) => r.id === rid);
  if (!recipe) {
    return (
      <SharedShell owner={access.owner}>
        <SharedMessage title="Recipe not available" text="This recipe is not part of this share anymore." />
      </SharedShell>
    );
  }
  return (
    <SharedShell owner={access.owner}>
      <article className="mx-auto max-w-4xl">
        {access.recipes.length > 1 && (
          <div className="no-print mb-3">
            <Link href={`/s/${token}`} className="btn-ghost -ml-3"><ArrowLeft className="h-4 w-4" /> All shared recipes</Link>
          </div>
        )}
        <RecipeView recipe={recipe} readOnly />
      </article>
    </SharedShell>
  );
}
