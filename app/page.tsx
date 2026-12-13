import Link from "next/link";
import { redirect } from "next/navigation";
import { BookHeart, Users, NotebookPen, Search, Heart, Calculator } from "lucide-react";
import { Logo } from "@/components/Logo";
import { getUser } from "@/lib/auth";

export default async function Home() {
  const user = await getUser().catch(() => null);
  if (user) redirect("/recipes");

  const features = [
    { icon: NotebookPen, title: "Ingredients & steps", text: "Write every recipe neatly — ingredients, step-by-step method and your secret notes." },
    { icon: Calculator, title: "Any number of people", text: "Recipe for 4 but cooking for 8? Change the number and every ingredient is recalculated." },
    { icon: Heart, title: "Favourites & ratings", text: "Star your best dishes and keep track of how often you cook them." },
    { icon: Search, title: "Find anything", text: "Search, filter by category, and keep your favourites one tap away." },
  ];

  return (
    <main className="mx-auto flex min-h-dvh max-w-5xl flex-col px-5 py-6">
      <header className="flex items-center justify-between">
        <Logo />
        <Link href="/login" className="btn-ghost">Log in</Link>
      </header>

      <section className="mt-12 grid items-center gap-10 md:mt-20 md:grid-cols-2">
        <div>
          <span className="chip"><BookHeart className="h-3.5 w-3.5" /> Your recipes, beautifully kept</span>
          <h1 className="font-display mt-4 text-4xl leading-tight font-bold text-blush-900 md:text-5xl">
            Every family recipe, <span className="text-blush-600 italic">one lovely diary.</span>
          </h1>
          <p className="mt-4 text-lg text-ink/75">
            Dastarkhwan is a cosy place to save your recipes — from ammi ki biryani to your favourite cake —
            with ingredients, steps and notes — and quantities that adjust for any number of people.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/signup" className="btn-primary px-7 py-3 text-base">Create free account</Link>
            <Link href="/login" className="btn-outline px-7 py-3 text-base">I already have one</Link>
          </div>
          <p className="mt-3 text-sm text-ink/60">Sign up with your email or phone number.</p>
        </div>

        <div className="card relative overflow-hidden p-6">
          <div className="absolute -top-10 -right-10 h-40 w-40 rounded-full bg-blush-100" />
          <div className="relative">
            <p className="font-script text-3xl text-blush-600">Chicken Karahi</p>
            <div className="mt-2 flex gap-2 text-xs">
              <span className="chip">Curries & Salan</span>
              <span className="chip"><Users className="h-3 w-3" /> 4 → 8 people</span>
            </div>
            <ul className="mt-4 space-y-2 text-sm">
              {[
                ["1 kg", "2 kg", "chicken"],
                ["4", "8", "tomatoes"],
                ["1 tbsp", "2 tbsp", "red chilli powder"],
                ["1/2 cup", "1 cup", "oil"],
              ].map(([a, b, n]) => (
                <li key={n} className="flex items-center justify-between rounded-2xl bg-blush-50 px-3 py-2">
                  <span className="capitalize">{n}</span>
                  <span>
                    <span className="text-ink/40 line-through">{a}</span>{" "}
                    <span className="font-bold text-blush-700">{b}</span>
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-3 flex items-center gap-1.5 text-xs text-mauve-700">
              <Heart className="h-3.5 w-3.5" /> Taste and adjust salt &amp; spices when cooking for more.
            </p>
          </div>
        </div>
      </section>

      <section className="mt-16 grid gap-4 sm:grid-cols-2 md:grid-cols-4">
        {features.map((f) => (
          <div key={f.title} className="card p-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blush-100 text-blush-600">
              <f.icon className="h-5 w-5" />
            </div>
            <h3 className="font-display mt-3 text-lg font-bold text-blush-900">{f.title}</h3>
            <p className="mt-1 text-sm text-ink/70">{f.text}</p>
          </div>
        ))}
      </section>

      <footer className="mt-auto pt-14 pb-2 text-center text-sm text-ink/50">
        Made with 💗 for the one who makes every meal special.
      </footer>
    </main>
  );
}
