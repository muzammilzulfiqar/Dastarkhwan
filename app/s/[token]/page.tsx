import type { Metadata } from "next";
import { RecipeCard } from "@/components/RecipeCard";
import { RecipeView } from "@/components/RecipeView";
import { PinForm } from "@/components/PinForm";
import { SharedMessage, SharedShell } from "@/components/SharedShell";
import { loadShared } from "@/lib/sharedAccess";
import { db } from "@/lib/db";

export const metadata: Metadata = {
  title: "Shared recipes",
  robots: { index: false, follow: false },
};

export default async function SharedPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const access = await loadShared(token);

  if (access.state === "missing") {
    return (
      <SharedShell>
        <SharedMessage title="Link not available" text="This share link doesn't exist or has been removed by its owner." />
      </SharedShell>
    );
  }
  if (access.state === "expired") {
    return (
      <SharedShell owner={access.owner}>
        <SharedMessage title="This link has expired" text={`Ask ${access.owner} to share it again.`} />
      </SharedShell>
    );
  }
  if (access.state === "locked") {
    return (
      <SharedShell owner={access.owner}>
        <PinForm token={token} owner={access.owner} />
      </SharedShell>
    );
  }

  const { share, owner, recipes } = access;
  const sql = await db();
  await sql`UPDATE dk_shares SET views = views + 1 WHERE token = ${token}`;

  if (recipes.length === 0) {
    return (
      <SharedShell owner={owner}>
        <SharedMessage title="Nothing here anymore" text="The recipes in this link are no longer available." />
      </SharedShell>
    );
  }

  if (recipes.length === 1) {
    return (
      <SharedShell owner={owner}>
        <article className="mx-auto max-w-4xl">
          <RecipeView recipe={recipes[0]} readOnly />
        </article>
      </SharedShell>
    );
  }

  return (
    <SharedShell owner={owner}>
      <div className="mb-5">
        <p className="font-script text-3xl text-blush-500">from {owner}&apos;s kitchen</p>
        <h1 className="font-display text-3xl font-bold text-blush-900">{share.title || `${recipes.length} recipes for you`}</h1>
      </div>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {recipes.map((r) => <RecipeCard key={r.id} r={r} href={`/s/${token}/${r.id}`} />)}
      </div>
    </SharedShell>
  );
}
