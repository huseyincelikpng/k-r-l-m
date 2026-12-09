/** "2.490" / "2490,50" / "2490.5" → kuruş. Geçersizse null. */
export function parseTL(input: string | null | undefined): number | null {
  if (input === null || input === undefined) return null;
  let s = String(input).trim().replace(/\s|TL|₺/gi, "");
  if (!s) return null;
  if (s.includes(",")) s = s.replace(/\./g, "").replace(",", ".");
  else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, "");
  const n = Number(s);
  if (!Number.isFinite(n) || n < 0) return null;
  return Math.round(n * 100);
}

export const kurusToInput = (k: number | null | undefined) => (k === null || k === undefined ? "" : (k / 100).toFixed(2).replace(".", ","));
