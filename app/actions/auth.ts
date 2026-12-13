"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { db, newId } from "@/lib/db";
import { parseIdentifier } from "@/lib/identifier";
import { createSession, destroySession, requireUser } from "@/lib/auth";

export type FormState = { error?: string; ok?: string; fields?: Record<string, string> } | undefined;

export async function signup(_: FormState, form: FormData): Promise<FormState> {
  const name = String(form.get("name") || "").trim();
  const identifierRaw = String(form.get("identifier") || "");
  const password = String(form.get("password") || "");
  const confirm = String(form.get("confirm") || "");
  const fields = { name, identifier: identifierRaw };

  if (name.length < 2) return { error: "Please enter your name.", fields };
  const id = parseIdentifier(identifierRaw);
  if (!id) return { error: "Please enter a valid email address or phone number (e.g. 0300 1234567).", fields };
  if (password.length < 6) return { error: "Password must be at least 6 characters.", fields };
  if (password !== confirm) return { error: "Passwords do not match.", fields };

  try {
    const sql = await db();
    const existing =
      id.kind === "email"
        ? await sql`SELECT id FROM dk_users WHERE email = ${id.value}`
        : await sql`SELECT id FROM dk_users WHERE phone = ${id.value}`;
    if (existing.length) {
      return { error: `An account with this ${id.kind} already exists. Please log in.` };
    }
    const hash = await bcrypt.hash(password, 10);
    const userId = newId("u_");
    await sql`INSERT INTO dk_users (id, name, email, phone, password_hash)
      VALUES (${userId}, ${name}, ${id.kind === "email" ? id.value : null}, ${id.kind === "phone" ? id.value : null}, ${hash})`;
    await createSession(userId);
  } catch (e) {
    console.error(e);
    return { error: (e as Error).message || "Something went wrong. Please try again.", fields };
  }
  redirect("/recipes?welcome=1");
}

export async function login(_: FormState, form: FormData): Promise<FormState> {
  const identifierRaw = String(form.get("identifier") || "");
  const fields = { identifier: identifierRaw };
  const id = parseIdentifier(identifierRaw);
  const password = String(form.get("password") || "");
  if (!id) return { error: "Please enter a valid email or phone number.", fields };
  if (!password) return { error: "Please enter your password.", fields };

  try {
    const sql = await db();
    const rows =
      id.kind === "email"
        ? await sql`SELECT id, password_hash FROM dk_users WHERE email = ${id.value}`
        : await sql`SELECT id, password_hash FROM dk_users WHERE phone = ${id.value}`;
    const user = rows[0];
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return { error: "Incorrect email/phone or password.", fields };
    }
    await createSession(user.id);
  } catch (e) {
    console.error(e);
    return { error: (e as Error).message || "Something went wrong. Please try again.", fields };
  }
  redirect("/recipes");
}

export async function logout() {
  await destroySession();
  redirect("/login");
}

export async function updateProfile(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireUser();
  const name = String(form.get("name") || "").trim();
  if (name.length < 2) return { error: "Please enter your name." };
  const sql = await db();
  await sql`UPDATE dk_users SET name = ${name} WHERE id = ${user.id}`;
  return { ok: "Profile updated ✨" };
}

export async function changePassword(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireUser();
  const current = String(form.get("current") || "");
  const next = String(form.get("next") || "");
  const confirm = String(form.get("confirm") || "");
  if (next.length < 6) return { error: "New password must be at least 6 characters." };
  if (next !== confirm) return { error: "New passwords do not match." };
  const sql = await db();
  const rows = await sql`SELECT password_hash FROM dk_users WHERE id = ${user.id}`;
  if (!rows[0] || !(await bcrypt.compare(current, rows[0].password_hash))) {
    return { error: "Current password is incorrect." };
  }
  const hash = await bcrypt.hash(next, 10);
  await sql`UPDATE dk_users SET password_hash = ${hash} WHERE id = ${user.id}`;
  return { ok: "Password changed 💗" };
}
