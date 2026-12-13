"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import {
  DURATIONS, expiryFor, getShare, isExpired, newPin, newToken, pinCookieName, pinProof, type Duration,
} from "@/lib/shares";

const durationSchema = z.enum(Object.keys(DURATIONS) as [Duration, ...Duration[]]);

const createSchema = z.object({
  recipeIds: z.array(z.string().max(40)).min(1, "Please choose at least one recipe").max(200),
  title: z.string().trim().max(120).default(""),
  duration: durationSchema,
  withPin: z.boolean(),
});

export type CreateShareResult =
  | { ok: true; token: string; pin: string | null; expiresAt: string | null }
  | { ok: false; error: string };

export async function createShare(input: unknown): Promise<CreateShareResult> {
  const user = await requireUser();
  const parsed = createSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid request" };
  const { recipeIds, title, duration, withPin } = parsed.data;
  const ids = Array.from(new Set(recipeIds));

  const sql = await db();
  const owned = await sql`SELECT id FROM dk_recipes
    WHERE user_id = ${user.id} AND id IN (SELECT jsonb_array_elements_text(${JSON.stringify(ids)}::jsonb))`;
  const ownedIds = new Set(owned.map((r) => r.id as string));
  const finalIds = ids.filter((id) => ownedIds.has(id));
  if (!finalIds.length) return { ok: false, error: "Those recipes were not found." };

  const token = newToken();
  const pin = withPin ? newPin() : null;
  const expires = expiryFor(duration);
  await sql`INSERT INTO dk_shares (token, user_id, title, recipe_ids, pin, duration, expires_at)
    VALUES (${token}, ${user.id}, ${title}, ${JSON.stringify(finalIds)}::jsonb, ${pin}, ${duration}, ${expires})`;
  revalidatePath("/shares");
  return { ok: true, token, pin, expiresAt: expires ? expires.toISOString() : null };
}

/** mode "new" generates a fresh PIN (old one stops working); "remove" makes the link open without a PIN. */
export async function changePin(token: string, mode: "new" | "remove") {
  const user = await requireUser();
  const pin = mode === "new" ? newPin() : null;
  const sql = await db();
  await sql`UPDATE dk_shares SET pin = ${pin}, pin_fails = 0, pin_locked_until = NULL
    WHERE token = ${token} AND user_id = ${user.id}`;
  revalidatePath("/shares");
  return { pin };
}

export async function changeDuration(token: string, duration: Duration) {
  const user = await requireUser();
  const d = durationSchema.parse(duration);
  const sql = await db();
  await sql`UPDATE dk_shares SET duration = ${d}, expires_at = ${expiryFor(d)}
    WHERE token = ${token} AND user_id = ${user.id}`;
  revalidatePath("/shares");
}

/** Deletes only the link. The recipes themselves are untouched. */
export async function destroyShare(token: string) {
  const user = await requireUser();
  const sql = await db();
  await sql`DELETE FROM dk_shares WHERE token = ${token} AND user_id = ${user.id}`;
  revalidatePath("/shares");
}

export type UnlockState = { error?: string } | undefined;

const MAX_FAILS = 8;
const LOCK_MINUTES = 15;

export async function unlockShare(token: string, _: UnlockState, form: FormData): Promise<UnlockState> {
  const share = await getShare(token);
  if (!share || isExpired(share)) redirect(`/s/${token}`);
  if (!share.pin) redirect(`/s/${token}`);

  if (share.pinLockedUntil && new Date(share.pinLockedUntil).getTime() > Date.now()) {
    return { error: `Too many wrong tries. Please wait ${LOCK_MINUTES} minutes and try again.` };
  }

  const entered = String(form.get("pin") || "").replace(/\D/g, "");
  const sql = await db();
  if (entered !== share.pin) {
    const rows = await sql`UPDATE dk_shares SET pin_fails = pin_fails + 1,
        pin_locked_until = CASE WHEN pin_fails + 1 >= ${MAX_FAILS} THEN now() + make_interval(mins => ${LOCK_MINUTES}) ELSE NULL END
      WHERE token = ${token} RETURNING pin_fails`;
    const fails = (rows[0]?.pin_fails as number) ?? 0;
    if (fails >= MAX_FAILS) {
      await sql`UPDATE dk_shares SET pin_fails = 0 WHERE token = ${token}`;
      return { error: `Too many wrong tries. Please wait ${LOCK_MINUTES} minutes and try again.` };
    }
    return { error: "That PIN is not correct. Please check with the person who shared it." };
  }

  await sql`UPDATE dk_shares SET pin_fails = 0, pin_locked_until = NULL WHERE token = ${token}`;
  const jar = await cookies();
  jar.set(pinCookieName(token), pinProof(token, share.pin), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: `/s/${token}`,
    maxAge: 60 * 60 * 24 * 30,
  });
  redirect(`/s/${token}`);
}
