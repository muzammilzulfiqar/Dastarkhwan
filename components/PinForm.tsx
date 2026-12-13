"use client";

import { useActionState } from "react";
import { KeyRound, Loader2 } from "lucide-react";
import { unlockShare } from "@/app/actions/shares";

export function PinForm({ token, owner }: { token: string; owner: string }) {
  const [state, action, pending] = useActionState(unlockShare.bind(null, token), undefined);
  return (
    <div className="card mx-auto mt-8 max-w-sm p-8 text-center">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-blush-100 text-blush-500">
        <KeyRound className="h-8 w-8" />
      </div>
      <h1 className="font-display mt-4 text-2xl font-bold text-blush-900">Enter PIN</h1>
      <p className="mt-1 text-sm text-ink/65">{owner} shared these recipes with a PIN. Please enter the 6-digit PIN they sent you.</p>
      <form action={action} className="mt-5 space-y-3">
        <input
          name="pin"
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="[0-9 ]*"
          maxLength={7}
          required
          autoFocus
          className="input text-center font-mono text-3xl tracking-[0.4em]"
          placeholder="••••••"
          aria-label="PIN"
        />
        {state?.error && <p className="rounded-2xl bg-blush-100 px-4 py-2.5 text-sm font-semibold text-blush-800">{state.error}</p>}
        <button className="btn-primary w-full py-3" disabled={pending}>
          {pending && <Loader2 className="h-4 w-4 animate-spin" />} Open recipes
        </button>
      </form>
    </div>
  );
}
