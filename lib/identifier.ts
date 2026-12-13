export type Identifier =
  | { kind: "email"; value: string }
  | { kind: "phone"; value: string };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Normalises a phone number. Pakistani local numbers (03xx...) become +923xx... */
export function normalizePhone(raw: string): string | null {
  let s = raw.trim().replace(/[\s\-().]/g, "");
  if (s.startsWith("00")) s = "+" + s.slice(2);
  if (/^03\d{9}$/.test(s)) s = "+92" + s.slice(1);
  if (/^3\d{9}$/.test(s)) s = "+92" + s;
  if (/^92\d{10}$/.test(s)) s = "+" + s;
  if (!/^\+\d{8,15}$/.test(s)) return null;
  return s;
}

export function parseIdentifier(raw: string): Identifier | null {
  const v = (raw || "").trim();
  if (!v) return null;
  if (v.includes("@")) {
    const e = v.toLowerCase();
    return EMAIL_RE.test(e) ? { kind: "email", value: e } : null;
  }
  const p = normalizePhone(v);
  return p ? { kind: "phone", value: p } : null;
}
