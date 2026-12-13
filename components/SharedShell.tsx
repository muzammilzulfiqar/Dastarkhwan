import Link from "next/link";
import { Logo } from "./Logo";

export function SharedShell({ children, owner }: { children: React.ReactNode; owner?: string }) {
  return (
    <div className="min-h-dvh pb-10">
      <header className="no-print border-b border-blush-100/80 bg-cream/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2.5">
          <Logo size="sm" />
          {owner && <span className="truncate text-sm font-semibold text-mauve-700">Shared by {owner} 💗</span>}
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 pt-6">{children}</main>
      <footer className="no-print mt-14 text-center text-sm text-ink/55">
        Want your own recipe diary?{" "}
        <Link href="/signup" className="font-bold text-blush-600 hover:underline">Create one free</Link>
      </footer>
    </div>
  );
}

export function SharedMessage({ title, text }: { title: string; text: string }) {
  return (
    <div className="card mx-auto mt-8 max-w-md p-8 text-center">
      <p className="text-5xl">🍽️</p>
      <h1 className="font-display mt-3 text-2xl font-bold text-blush-900">{title}</h1>
      <p className="mt-2 text-ink/65">{text}</p>
    </div>
  );
}
