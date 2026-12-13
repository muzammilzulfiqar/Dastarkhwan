"use client";

import { useActionState } from "react";
import { Loader2 } from "lucide-react";
import { changePassword, updateProfile, type FormState } from "@/app/actions/auth";

function Msg({ s }: { s: FormState }) {
  if (!s) return null;
  if (s.error) return <p className="rounded-2xl bg-blush-100 px-4 py-2 text-sm font-semibold text-blush-800">{s.error}</p>;
  if (s.ok) return <p className="rounded-2xl bg-mauve-100 px-4 py-2 text-sm font-semibold text-mauve-700">{s.ok}</p>;
  return null;
}

export function ProfileForms({ name }: { name: string }) {
  const [p, profileAction, p1] = useActionState(updateProfile, undefined);
  const [pw, pwAction, p2] = useActionState(changePassword, undefined);
  return (
    <>
      <form action={profileAction} className="card space-y-3 p-6">
        <h2 className="font-display text-xl font-bold text-blush-900">Your name</h2>
        <input name="name" defaultValue={name} className="input" required />
        <Msg s={p} />
        <button className="btn-primary" disabled={p1}>{p1 && <Loader2 className="h-4 w-4 animate-spin" />} Save</button>
      </form>
      <form action={pwAction} className="card space-y-3 p-6">
        <h2 className="font-display text-xl font-bold text-blush-900">Change password</h2>
        <input name="current" type="password" className="input" placeholder="Current password" autoComplete="current-password" required />
        <input name="next" type="password" className="input" placeholder="New password (min 6)" autoComplete="new-password" minLength={6} required />
        <input name="confirm" type="password" className="input" placeholder="Confirm new password" autoComplete="new-password" required />
        <Msg s={pw} />
        <button className="btn-primary" disabled={p2}>{p2 && <Loader2 className="h-4 w-4 animate-spin" />} Update password</button>
      </form>
    </>
  );
}
