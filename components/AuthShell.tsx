import Link from "next/link";
import { Logo } from "./Logo";

export function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <main className="flex min-h-dvh items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-6 flex justify-center">
          <Link href="/"><Logo size="lg" /></Link>
        </div>
        <div className="card p-6 sm:p-8">
          <h1 className="font-display text-2xl font-bold text-blush-900">{title}</h1>
          <p className="mt-1 mb-6 text-sm text-ink/65">{subtitle}</p>
          {children}
        </div>
      </div>
    </main>
  );
}
