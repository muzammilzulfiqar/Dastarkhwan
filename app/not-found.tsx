import Link from "next/link";
import { LogoMark } from "@/components/Logo";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-4 text-center">
      <LogoMark className="h-20 w-20" />
      <h1 className="font-display mt-4 text-3xl font-bold text-blush-900">Oops, this plate is empty</h1>
      <p className="mt-2 text-ink/60">We couldn&apos;t find that page.</p>
      <Link href="/recipes" className="btn-primary mt-6">Back to my recipes</Link>
    </main>
  );
}
