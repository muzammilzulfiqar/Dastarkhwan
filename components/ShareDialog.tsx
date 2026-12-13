"use client";

import Link from "next/link";
import { useEffect, useState, useTransition } from "react";
import { X, Link2, KeyRound, Loader2, Copy, Check, MessageCircle, Share2, CalendarClock } from "lucide-react";
import { createShare } from "@/app/actions/shares";
import { DURATION_LABELS, formatExpiry, shareMessage, shareUrl, type DurationKey } from "@/lib/shareText";

type Item = { id: string; title: string };

export function CopyButton({ text, label = "Copy", className = "btn-outline" }: { text: string; label?: string; className?: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
        } catch {
          const ta = document.createElement("textarea");
          ta.value = text;
          document.body.appendChild(ta);
          ta.select();
          document.execCommand("copy");
          ta.remove();
        }
        setDone(true);
        setTimeout(() => setDone(false), 1800);
      }}
      className={className}
    >
      {done ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} {done ? "Copied!" : label}
    </button>
  );
}

export function SendButtons({ message, title }: { message: string; title: string }) {
  const [canShare, setCanShare] = useState(false);
  useEffect(() => setCanShare(typeof navigator !== "undefined" && !!navigator.share), []);
  return (
    <div className="flex flex-wrap gap-2">
      <a href={`https://wa.me/?text=${encodeURIComponent(message)}`} target="_blank" rel="noreferrer" className="btn bg-[#25D366] text-white hover:bg-[#1ebe5b]">
        <MessageCircle className="h-4 w-4" /> WhatsApp
      </a>
      <CopyButton text={message} label="Copy message" />
      {canShare && (
        <button type="button" onClick={() => navigator.share({ title, text: message }).catch(() => {})} className="btn-outline">
          <Share2 className="h-4 w-4" /> More
        </button>
      )}
    </div>
  );
}

export function ShareDialog({ items, onClose, onDone }: { items: Item[]; onClose: () => void; onDone?: () => void }) {
  const [title, setTitle] = useState("");
  const [duration, setDuration] = useState<DurationKey>("month");
  const [withPin, setWithPin] = useState(true);
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ url: string; pin: string | null; expiresAt: string | null } | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  const create = () => {
    setError(null);
    start(async () => {
      const res = await createShare({ recipeIds: items.map((i) => i.id), title, duration, withPin });
      if (!res.ok) return setError(res.error);
      setResult({ url: shareUrl(res.token), pin: res.pin, expiresAt: res.expiresAt });
      onDone?.();
    });
  };

  const message = result
    ? shareMessage({ url: result.url, pin: result.pin, count: items.length, title: title.trim(), firstTitle: items[0]?.title })
    : "";

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-blush-900/30 backdrop-blur-sm sm:items-center" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Share recipes"
        onClick={(e) => e.stopPropagation()}
        className="max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-cream p-6 shadow-soft sm:rounded-3xl"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-bold text-blush-900">{result ? "Link ready! 💌" : "Share recipes"}</h2>
            <p className="mt-0.5 text-sm text-ink/60">
              {items.length === 1 ? `“${items[0].title}”` : `${items.length} recipes selected`}
            </p>
          </div>
          <button onClick={onClose} className="rounded-full p-2 text-blush-500 hover:bg-blush-100" aria-label="Close"><X className="h-5 w-5" /></button>
        </div>

        {!result ? (
          <div className="mt-5 space-y-5">
            {items.length > 1 && (
              <div className="flex max-h-28 flex-wrap gap-1.5 overflow-y-auto">
                {items.map((i) => <span key={i.id} className="chip">{i.title}</span>)}
              </div>
            )}
            <div>
              <label className="label">Name for this share (optional)</label>
              <input value={title} onChange={(e) => setTitle(e.target.value)} className="input" placeholder={items.length > 1 ? "e.g. Eid special for Sana" : "e.g. For Khala"} maxLength={120} />
            </div>
            <div>
              <span className="label flex items-center gap-1"><CalendarClock className="h-3.5 w-3.5" /> Link kitne arse ke liye?</span>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {(Object.keys(DURATION_LABELS) as DurationKey[]).map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDuration(d)}
                    className={`rounded-2xl px-3 py-2.5 text-sm font-bold ring-1 transition ${
                      duration === d ? "bg-blush-600 text-white ring-blush-600 shadow-soft" : "bg-white text-blush-700 ring-blush-200 hover:bg-blush-50"
                    }`}
                  >
                    {DURATION_LABELS[d]}
                  </button>
                ))}
              </div>
            </div>
            <label className="flex cursor-pointer items-start gap-3 rounded-2xl bg-white p-4 ring-1 ring-blush-100">
              <input type="checkbox" checked={withPin} onChange={(e) => setWithPin(e.target.checked)} className="mt-1 h-5 w-5 accent-blush-500" />
              <span>
                <span className="flex items-center gap-1.5 font-bold text-blush-800"><KeyRound className="h-4 w-4" /> Protect with a PIN</span>
                <span className="block text-sm text-ink/60">A 6-digit PIN will be created. Only people with the link <i>and</i> the PIN can open it.</span>
              </span>
            </label>
            {error && <p className="rounded-2xl bg-blush-100 px-4 py-2.5 text-sm font-semibold text-blush-800">{error}</p>}
            <button onClick={create} disabled={pending} className="btn-primary w-full py-3">
              {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Link2 className="h-4 w-4" />} Create share link
            </button>
          </div>
        ) : (
          <div className="mt-5 space-y-4">
            <div>
              <span className="label">Link</span>
              <div className="flex gap-2">
                <input readOnly value={result.url} className="input min-w-0 flex-1 text-sm" onFocus={(e) => e.target.select()} />
                <CopyButton text={result.url} label="" className="btn-soft px-4" />
              </div>
            </div>
            {result.pin && (
              <div className="rounded-2xl bg-white p-4 text-center ring-1 ring-blush-100">
                <span className="label">PIN</span>
                <p className="font-mono text-4xl font-bold tracking-[0.3em] text-blush-700">{result.pin}</p>
                <p className="mt-1 text-xs text-ink/55">Send this PIN along with the link.</p>
              </div>
            )}
            <p className="text-center text-sm font-semibold text-mauve-700">{formatExpiry(result.expiresAt)}</p>
            <SendButtons message={message} title="Recipes from Dastarkhwan" />
            <p className="text-xs text-ink/55">
              You can change the PIN or destroy this link anytime from{" "}
              <Link href="/shares" className="font-bold text-blush-600 underline">Shared</Link>. Your recipes stay safe either way.
            </p>
            <button onClick={onClose} className="btn-soft w-full">Done</button>
          </div>
        )}
      </div>
    </div>
  );
}
