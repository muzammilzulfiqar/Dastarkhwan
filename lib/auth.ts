import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SignJWT, jwtVerify } from "jose";
import { db } from "./db";

const COOKIE = "dk_session";
const MAX_AGE = 60 * 60 * 24 * 60; // 60 days

export function secretString() {
  const s =
    process.env.AUTH_SECRET ||
    (process.env.DATABASE_URL ? "dk-" + process.env.DATABASE_URL : "");
  if (!s) throw new Error("AUTH_SECRET is not set");
  return s;
}

function secret() {
  const s =
    process.env.AUTH_SECRET ||
    // Fallback so the app still works if AUTH_SECRET is missing; derived from the DB URL (server-only).
    (process.env.DATABASE_URL ? "dk-" + process.env.DATABASE_URL : "");
  if (!s) throw new Error("AUTH_SECRET is not set");
  return new TextEncoder().encode(s);
}

export type SessionUser = {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
};

export async function createSession(userId: string) {
  const token = await new SignJWT({ sub: userId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE}s`)
    .sign(secret());
  const jar = await cookies();
  jar.set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function destroySession() {
  const jar = await cookies();
  jar.delete(COOKIE);
}

export async function getUser(): Promise<SessionUser | null> {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    if (!payload.sub) return null;
    const sql = await db();
    const rows = await sql`SELECT id, name, email, phone FROM dk_users WHERE id = ${payload.sub}`;
    return (rows[0] as SessionUser) ?? null;
  } catch {
    return null;
  }
}

export async function requireUser(): Promise<SessionUser> {
  const user = await getUser();
  if (!user) redirect("/login");
  return user;
}
