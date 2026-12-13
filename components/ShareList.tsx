"use client";

import Link from "next/link";
import { useEffect, useState, useTransition } from "react";
import { KeyRound, Trash2, Loader2, RefreshCw, Eye, CalendarClock, LockOpen, Lock, ChevronDown, ChevronUp } from "lucide-react";
import type { Share } from "@/lib/shares";
import { changeDuration, changePin, destroyShare } from "@/app/actions/shares";
import { DURATION_LABELS, formatExpiry, shareMessage, shareUrl, type DurationKey } from "@/lib/shareText";
import { CopyButton, SendButtons } from "./ShareDialog";

type Row = Share & { recipes: { id: string; title: string }[] };

function ShareCard({ s }: { s: Row }) {
  const [pending, start] = useTransition();
  const [busy, setBusy] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [url, setUrl] = useState(`/s/${s.token}`);
  useEffect(() => setUrl(shareUrl(s.token)), [s.token]);
  const expired = !!s.expiresAt && new Date(s.expiresAt).getTime() <= Date.now();

  const run = (key: string, fn: () => Promise<unknown>) => {
    setBusy(key);
    start(async () => {
      await fn();
      setBusy(null);
    });
  };
  const spin = (k: string) => pending && busy === k;
  const name = s.title || (s.recipes.length === 1 ? s.recipes[0].title : `${s.recipes.length} recipes`);
  const message = shareMessage({ url, pin: s.pin, count: s.recipes.length, title: s.title, firstTitle: s.recipes[0]?.title });

  return (
    <li className={`card p-5 ${expired ? "opacity-75" : ""}`}>
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <h2 className="font-display truncate text-lg font-bold text-blush-900">{name}</h2>
          <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs font-semibold text-ink/55">
            <span className={`inline-flex items-center gap-1 ${expired ? "text-blush-700" : ""}`}>
              <CalendarClock className="h-3.5 w-3.5" /> {formatExpiry(s.expiresAt)}
            </span>
            <span className="inline-flex items-center gap-1">{s.pin ? <Lock className="h-3.5 w-3.5" /> : <LockOpen className="h-3.5 w-3.5" />} {s.pin ? "PIN protected" : "No PIN"}</span>
            <span className="inline-flex items-center gap-1"><Eye className="h-3.5 w-3.5" /> {s.views} view{s.views === 1 ? "" : "s"}</span>
          </div>
        </div>
        {s.pin && (
          <div className="shrink-0 rounded-2xl bg-blush-50 px-3 py-1.5 text-center ring-1 ring-blush-100">
            <p className="text-[0.65rem] font-bold tracking-wider text-blush-700/70 uppercase">PIN</p>
            <p className="font-mono text-lg font-bold tracking-widest text-blush-700">{s.pin}</p>
          </div>
        )}
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {s.recipes.length === 0 ? (
          <span className="text-sm text-ink/50">The recipes in this link were deleted.</span>
        ) : (
          s.recipes.map((r) => <Link key={r.id} href={`/recipes/${r.id}`} className="chip hover:bg-blush-200">{r.title}</Link>)
        )}
      </div>

      <div className="mt-4 flex gap-2">
        <input readOnly value={url} className="input min-w-0 flex-1 py-2 text-sm" onFocus={(e) => e.target.select()} />
        <CopyButton text={url} label="" className="btn-soft px-4" />
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <SendButtons message={message} title={name} />
        <button onClick={() => setOpen((o) => !o)} className="btn-ghost ml-auto">
          Manage {open ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </button>
      </div>

      {open && (
        <div className="mt-3 space-y-4 rounded-2xl bg-blush-50/70 p-4 ring-1 ring-blush-100">
          <div>
            <span className="label">PIN</span>
            <div className="flex flex-wrap gap-2">
              <button onClick={() => run("pin", () => changePin(s.token, "new"))} className="btn-outline">
                {spin("pin") ? <Loader2 className="h-4 w-4 animate-spin" /> : s.pin ? <RefreshCw className="h-4 w-4" /> : <KeyRound className="h-4 w-4" />}
                {s.pin ? "Change PIN" : "Add a PIN"}
              </button>
              {s.pin && (
                <button onClick={() => run("nopin", () => changePin(s.token, "remove"))} className="btn-ghost">
                  {spin("nopin") ? <Loader2 className="h-4 w-4 animate-spin" /> : <LockOpen className="h-4 w-4" />} Remove PIN
                </button>
              )}
            </div>
            <p className="mt-1.5 text-xs text-ink/55">Changing the PIN means the old PIN stops working — send the new one to whoever should still see it.</p>
          </div>
          <div>
            <span className="label">{expired ? "Renew link for" : "Change validity (from today)"}</span>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(DURATION_LABELS) as DurationKey[]).map((d) => (
                <button key={d} onClick={() => run(d, () => changeDuration(s.token, d))} className="btn-outline px-4 py-2">
                  {spin(d) && <Loader2 className="h-4 w-4 animate-spin" />} {DURATION_LABELS[d]}
                </button>
              ))}
            </div>
          </div>
          <div className="border-t border-blush-100 pt-4">
            <button
              onClick={() => {
                if (confirm("Destroy this link? Anyone who has it will no longer be able to open it. Your recipes will not be deleted."))
                  run("del", () => destroyShare(s.token));
              }}
              className="btn text-blush-700 ring-1 ring-blush-300 hover:bg-blush-100"
            >
              {spin("del") ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />} Destroy link
            </button>
          </div>
        </div>
      )}
      <p className="mt-3 text-[0.7rem] text-ink/40">Created {new Date(s.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</p>
    </li>
  );
}

export function ShareList({ shares }: { shares: Row[] }) {
  return (
    <ul className="space-y-4">
      {shares.map((s) => <ShareCard key={s.token} s={s} />)}
    </ul>
  );
}
