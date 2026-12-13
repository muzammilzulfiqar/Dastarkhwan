import type { Ingredient } from "./types";

const UNICODE_FRACTIONS: Record<string, string> = {
  "½": "1/2", "⅓": "1/3", "⅔": "2/3", "¼": "1/4", "¾": "3/4",
  "⅕": "1/5", "⅛": "1/8", "⅜": "3/8", "⅝": "5/8", "⅞": "7/8",
};

/** Parses "1", "1.5", "1/2", "1 1/2", "½", "2-3" (uses both ends). Returns null if not numeric. */
export function parseQuantity(q: string): number[] | null {
  if (!q) return null;
  let s = q.trim();
  for (const [k, v] of Object.entries(UNICODE_FRACTIONS)) s = s.replace(k, " " + v);
  s = s.trim();
  const parts = s.split(/\s*(?:-|–|to)\s*/);
  const nums: number[] = [];
  for (const part of parts) {
    const n = parseSingle(part.trim());
    if (n === null) return null;
    nums.push(n);
  }
  return nums.length ? nums : null;
}

function parseSingle(s: string): number | null {
  if (/^\d+(\.\d+)?$/.test(s)) return parseFloat(s);
  let m = s.match(/^(\d+)\s+(\d+)\/(\d+)$/);
  if (m) return +m[1] + +m[2] / +m[3];
  m = s.match(/^(\d+)\/(\d+)$/);
  if (m) return +m[1] / +m[2];
  return null;
}

const NICE: [number, string][] = [
  [0, ""], [0.125, "1/8"], [0.25, "1/4"], [1 / 3, "1/3"], [0.5, "1/2"],
  [2 / 3, "2/3"], [0.75, "3/4"], [1, ""],
];

export function formatQuantity(n: number, unit = ""): string {
  if (n <= 0) return "0";
  const u = unit.toLowerCase();
  // Metric weights / volumes: round to sensible whole numbers
  if (["g", "ml"].includes(u)) {
    if (n >= 100) return String(Math.round(n / 5) * 5);
    return String(Math.round(n));
  }
  if (["kg", "litre", "l"].includes(u)) return String(Math.round(n * 100) / 100);
  const whole = Math.floor(n);
  const frac = n - whole;
  let best = NICE[0];
  for (const cand of NICE) if (Math.abs(cand[0] - frac) < Math.abs(best[0] - frac)) best = cand;
  if (best[0] === 1) return String(whole + 1);
  if (!best[1]) return whole ? String(whole) : String(Math.round(n * 100) / 100);
  return whole ? `${whole} ${best[1]}` : best[1];
}

/** Simple proportional scaling — used instantly in the UI and as a fallback if AI is unavailable. */
export function scaleIngredientsMath(ings: Ingredient[], from: number, to: number): Ingredient[] {
  const factor = to / (from || 1);
  return ings.map((ing) => {
    const nums = parseQuantity(ing.quantity);
    if (!nums) return { ...ing };
    const scaled = nums.map((n) => formatQuantity(n * factor, ing.unit));
    return { ...ing, quantity: scaled.join("-") };
  });
}
