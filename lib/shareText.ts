export const DURATION_LABELS = {
  week: "1 week",
  month: "1 month",
  year: "1 year",
  forever: "Forever",
} as const;
export type DurationKey = keyof typeof DURATION_LABELS;

export function shareUrl(token: string) {
  return `${window.location.origin}/s/${token}`;
}

export function shareMessage(opts: { url: string; pin: string | null; count: number; title?: string; firstTitle?: string }) {
  const what = opts.title
    ? `“${opts.title}”`
    : opts.count === 1 && opts.firstTitle
      ? `my recipe for ${opts.firstTitle}`
      : `${opts.count} of my recipes`;
  return (
    `🍽️ Sharing ${what} from my Dastarkhwan recipe diary:\n${opts.url}` +
    (opts.pin ? `\n\nPIN: ${opts.pin}` : "")
  );
}

export function formatExpiry(expiresAt: string | null) {
  if (!expiresAt) return "Never expires";
  const d = new Date(expiresAt);
  const label = d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  return d.getTime() <= Date.now() ? `Expired on ${label}` : `Valid until ${label}`;
}
