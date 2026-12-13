import Link from "next/link";
import { Plus, BookHeart, UserRound, Share2 } from "lucide-react";
import { Logo } from "@/components/Logo";
import { requireUser } from "@/lib/auth";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  return (
    <div className="min-h-dvh pb-24 sm:pb-10">
      <header className="no-print sticky top-0 z-30 border-b border-blush-100/80 bg-cream/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-2.5">
          <Link href="/recipes"><Logo size="sm" /></Link>
          <nav className="hidden items-center gap-1 sm:flex">
            <Link href="/recipes" className="btn-ghost"><BookHeart className="h-4 w-4" /> My recipes</Link>
            <Link href="/shares" className="btn-ghost"><Share2 className="h-4 w-4" /> Shared</Link>
            <Link href="/profile" className="btn-ghost"><UserRound className="h-4 w-4" /> {user.name.split(" ")[0]}</Link>
            <Link href="/recipes/new" className="btn-primary ml-1"><Plus className="h-4 w-4" /> New recipe</Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 pt-5">{children}</main>

      {/* mobile bottom bar */}
      <nav className="no-print fixed inset-x-0 bottom-0 z-30 border-t border-blush-100 bg-white/90 backdrop-blur-md sm:hidden">
        <div className="mx-auto grid max-w-md grid-cols-4 items-center px-4 py-2 text-xs font-bold text-blush-700">
          <Link href="/recipes" className="flex flex-col items-center gap-0.5"><BookHeart className="h-5 w-5" />Recipes</Link>
          <Link href="/shares" className="flex flex-col items-center gap-0.5"><Share2 className="h-5 w-5" />Shared</Link>
          <Link href="/recipes/new" className="mx-auto -mt-7 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-blush-400 to-blush-600 text-white shadow-soft" aria-label="New recipe">
            <Plus className="h-7 w-7" />
          </Link>
          <Link href="/profile" className="flex flex-col items-center gap-0.5"><UserRound className="h-5 w-5" />Profile</Link>
        </div>
      </nav>
    </div>
  );
}
