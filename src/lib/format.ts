/** Kuruş → "2.490 TL" (küsurat varsa "2.490,50 TL") */
export function formatPrice(kurus: number, locale: "tr" | "en" = "tr"): string {
  const tl = kurus / 100;
  const hasFraction = kurus % 100 !== 0;
  const n = new Intl.NumberFormat(locale === "tr" ? "tr-TR" : "en-GB", {
    minimumFractionDigits: hasFraction ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(tl);
  return `${n} TL`;
}

export function formatDate(iso: string | null | undefined, locale: "tr" | "en" = "tr"): string {
  if (!iso) return "—";
  return new Intl.DateTimeFormat(locale === "tr" ? "tr-TR" : "en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Europe/Istanbul",
  }).format(new Date(iso));
}

export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return "—";
  return new Intl.DateTimeFormat("tr-TR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Europe/Istanbul",
  }).format(new Date(iso));
}

export const mm = (n: number) => `${n} mm`;
export const dims = (d: { width_mm: number; height_mm: number; depth_mm: number }) =>
  `${d.width_mm} × ${d.height_mm} × ${d.depth_mm} mm`;

export function weight(g: number) {
  return g >= 1000 ? `${(g / 1000).toLocaleString("tr-TR", { maximumFractionDigits: 2 })} kg` : `${g} g`;
}

/** KDV dahil tutardan KDV payını hesaplar. */
export function vatPortion(grossKurus: number, rate: number): number {
  return Math.round(grossKurus - grossKurus / (1 + rate / 100));
}

export function leadTimeText(min: number, max: number) {
  return min === max ? `${max} iş günü` : `${min}–${max} iş günü`;
}

/** TR için güvenli slug üretimi */
export function slugify(input: string): string {
  const map: Record<string, string> = { ç: "c", ğ: "g", ı: "i", ö: "o", ş: "s", ü: "u", â: "a", î: "i", û: "u" };
  return input
    .toLocaleLowerCase("tr-TR")
    .split("")
    .map((c) => map[c] ?? c)
    .join("")
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
