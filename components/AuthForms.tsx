"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { Mail, Phone, Eye, EyeOff, Loader2 } from "lucide-react";
import { login, signup, type FormState } from "@/app/actions/auth";

function PasswordInput({ name, placeholder, autoComplete }: { name: string; placeholder: string; autoComplete: string }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input
        name={name}
        type={show ? "text" : "password"}
        className="input pr-11"
        placeholder={placeholder}
        autoComplete={autoComplete}
        required
        minLength={autoComplete === "new-password" ? 6 : undefined}
      />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        className="absolute top-1/2 right-3 -translate-y-1/2 text-blush-400 hover:text-blush-600"
        aria-label={show ? "Hide password" : "Show password"}
      >
        {show ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
      </button>
    </div>
  );
}

function ErrorBox({ state }: { state: FormState }) {
  if (!state?.error) return null;
  return <p className="rounded-2xl bg-blush-100 px-4 py-2.5 text-sm font-semibold text-blush-800">{state.error}</p>;
}

export function LoginForm() {
  const [state, action, pending] = useActionState(login, undefined);
  return (
    <form action={action} className="space-y-4">
      <div>
        <label className="label">Email or phone number</label>
        <input key={state?.fields?.identifier} defaultValue={state?.fields?.identifier} name="identifier" className="input" placeholder="you@example.com or 0300 1234567" autoComplete="username" required />
      </div>
      <div>
        <label className="label">Password</label>
        <PasswordInput name="password" placeholder="Your password" autoComplete="current-password" />
      </div>
      <ErrorBox state={state} />
      <button className="btn-primary w-full py-3" disabled={pending}>
        {pending && <Loader2 className="h-4 w-4 animate-spin" />} Log in
      </button>
      <p className="text-center text-sm text-ink/70">
        New here?{" "}
        <Link href="/signup" className="font-bold text-blush-600 hover:underline">Create an account</Link>
      </p>
    </form>
  );
}

export function SignupForm() {
  const [state, action, pending] = useActionState(signup, undefined);
  const [mode, setMode] = useState<"email" | "phone">("email");
  return (
    <form action={action} className="space-y-4">
      <div>
        <label className="label">Your name</label>
        <input key={"n" + (state?.fields?.name ?? "")} defaultValue={state?.fields?.name} name="name" className="input" placeholder="e.g. Ayesha" autoComplete="name" required />
      </div>
      <div>
        <div className="mb-2 grid grid-cols-2 gap-1 rounded-full bg-blush-100 p-1">
          {(["email", "phone"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`flex items-center justify-center gap-1.5 rounded-full py-2 text-sm font-bold transition ${
                mode === m ? "bg-white text-blush-700 shadow" : "text-blush-600/70"
              }`}
            >
              {m === "email" ? <Mail className="h-4 w-4" /> : <Phone className="h-4 w-4" />}
              {m === "email" ? "Email" : "Phone"}
            </button>
          ))}
        </div>
        {mode === "email" ? (
          <input key={"e" + (state?.fields?.identifier ?? "")} defaultValue={state?.fields?.identifier} name="identifier" type="email" className="input" placeholder="you@example.com" autoComplete="email" required />
        ) : (
          <input key={"p" + (state?.fields?.identifier ?? "")} defaultValue={state?.fields?.identifier} name="identifier" type="tel" className="input" placeholder="0300 1234567 or +92 300 1234567" autoComplete="tel" required />
        )}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label">Password</label>
          <PasswordInput name="password" placeholder="At least 6 characters" autoComplete="new-password" />
        </div>
        <div>
          <label className="label">Confirm</label>
          <PasswordInput name="confirm" placeholder="Type it again" autoComplete="new-password" />
        </div>
      </div>
      <ErrorBox state={state} />
      <button className="btn-primary w-full py-3" disabled={pending}>
        {pending && <Loader2 className="h-4 w-4 animate-spin" />} Create my diary
      </button>
      <p className="text-center text-sm text-ink/70">
        Already have an account?{" "}
        <Link href="/login" className="font-bold text-blush-600 hover:underline">Log in</Link>
      </p>
    </form>
  );
}
