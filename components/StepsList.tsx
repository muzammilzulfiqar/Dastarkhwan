"use client";

import { useState } from "react";
import { Check } from "lucide-react";

export function StepsList({ steps }: { steps: string[] }) {
  const [done, setDone] = useState<Set<number>>(new Set());
  if (!steps.length) return null;
  const toggle = (i: number) =>
    setDone((d) => {
      const n = new Set(d);
      if (n.has(i)) n.delete(i);
      else n.add(i);
      return n;
    });
  return (
    <section className="card p-6">
      <div className="flex items-baseline justify-between">
        <h2 className="font-display text-xl font-bold text-blush-900">Method</h2>
        <span className="no-print text-xs text-ink/50">Tap a step when it&apos;s done</span>
      </div>
      <ol className="mt-4 space-y-4">
        {steps.map((s, i) => (
          <li key={i}>
            <button onClick={() => toggle(i)} className="flex w-full gap-3 text-left">
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold transition ${
                  done.has(i) ? "bg-mauve-500 text-white" : "bg-gradient-to-br from-blush-400 to-blush-600 text-white"
                }`}
              >
                {done.has(i) ? <Check className="h-4 w-4" /> : i + 1}
              </span>
              <p className={`pt-1 whitespace-pre-wrap transition ${done.has(i) ? "text-ink/40 line-through" : "text-ink/85"}`}>{s}</p>
            </button>
          </li>
        ))}
      </ol>
    </section>
  );
}
