import "server-only";
import { createHmac, randomBytes, randomInt, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { db } from "./db";
import { secretString } from "./auth";
import { rowToRecipe, type Recipe } from "./types";

import { DURATION_LABELS, type DurationKey } from "./shareText";

export const DURATIONS = DURATION_LABELS;
export type Duration = DurationKey;

export type Share = {
  token: string;
  userId: string;
  title: string;
  recipeIds: string[];
  pin: string | null;
  pinLockedUntil: string | null;
  duration: Duration;
  expiresAt: string | null;
  views: number;
  createdAt: string;
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function rowToShare(r: any): Share {
  return {
    token: r.token,
    userId: r.user_id,
    title: r.title ?? "",
    recipeIds: r.recipe_ids ?? [],
    pin: r.pin ?? null,
    pinLockedUntil: r.pin_locked_until ? new Date(r.pin_locked_until).toISOString() : null,
    duration: (r.duration ?? "forever") as Duration,
    expiresAt: r.expires_at ? new Date(r.expires_at).toISOString() : null,
    views: r.views ?? 0,
    createdAt: new Date(r.created_at).toISOString(),
  };
}

export function newToken() {
  return randomBytes(16).toString("base64url");
}

export function newPin() {
  return String(randomInt(0, 1_000_000)).padStart(6, "0");
}

export function expiryFor(duration: Duration, from = new Date()): Date | null {
  const d = new Date(from);
  if (duration === "week") d.setDate(d.getDate() + 7);
  else if (duration === "month") d.setMonth(d.getMonth() + 1);
  else if (duration === "year") d.setFullYear(d.getFullYear() + 1);
  else return null;
  return d;
}

export function isExpired(s: Share) {
  return !!s.expiresAt && new Date(s.expiresAt).getTime() <= Date.now();
}

export async function getShare(token: string): Promise<Share | null> {
  if (!/^[A-Za-z0-9_-]{10,40}$/.test(token)) return null;
  const sql = await db();
  const rows = await sql`SELECT * FROM dk_shares WHERE token = ${token}`;
  return rows[0] ? rowToShare(rows[0]) : null;
}

export const pinCookieName = (token: string) => `dk_pin_${token}`;

/** Cookie value proving the visitor entered the current PIN (changes when the PIN changes). */
export function pinProof(token: string, pin: string) {
  return createHmac("sha256", secretString()).update(`share:${token}:${pin}`).digest("base64url");
}

export async function hasPinAccess(share: Share) {
  if (!share.pin) return true;
  const jar = await cookies();
  const v = jar.get(pinCookieName(share.token))?.value;
  if (!v) return false;
  const expected = Buffer.from(pinProof(share.token, share.pin));
  const got = Buffer.from(v);
  return expected.length === got.length && timingSafeEqual(expected, got);
}

/** Recipes in a share that still exist and still belong to the owner, in the shared order. */
export async function sharedRecipes(share: Share): Promise<Recipe[]> {
  if (!share.recipeIds.length) return [];
  const sql = await db();
  const rows = await sql`SELECT * FROM dk_recipes
    WHERE user_id = ${share.userId} AND id IN (SELECT jsonb_array_elements_text(${JSON.stringify(share.recipeIds)}::jsonb))`;
  const byId = new Map(rows.map((r) => [r.id as string, rowToRecipe(r)]));
  return share.recipeIds.map((id) => byId.get(id)).filter(Boolean) as Recipe[];
}

export async function ownerName(userId: string) {
  const sql = await db();
  const rows = await sql`SELECT name FROM dk_users WHERE id = ${userId}`;
  return (rows[0]?.name as string) ?? "Someone";
}
