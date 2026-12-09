import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { getSessionSecret } from "@/config/env";

/**
 * Basit sabit pencereli hız sınırlayıcı (süreç belleğinde).
 * Not: Sunucusuz ortamda her örneğin kendi sayacı vardır. Yüksek trafikte paylaşımlı bir
 * depo (ör. Upstash Redis veya Supabase tablosu) ile değiştirilmelidir — bkz. docs/GUVENLIK.md
 */
const buckets = new Map<string, { count: number; reset: number }>();

export function rateLimit(key: string, limit: number, windowMs: number): { ok: boolean; retryAfter: number } {
  const now = Date.now();
  const b = buckets.get(key);
  if (!b || b.reset < now) {
    buckets.set(key, { count: 1, reset: now + windowMs });
    if (buckets.size > 5000) for (const [k, v] of buckets) if (v.reset < now) buckets.delete(k);
    return { ok: true, retryAfter: 0 };
  }
  b.count++;
  return b.count > limit ? { ok: false, retryAfter: Math.ceil((b.reset - now) / 1000) } : { ok: true, retryAfter: 0 };
}

export function clientIp(headers: Headers): string {
  return (
    headers.get("x-nf-client-connection-ip") ||
    headers.get("x-real-ip") ||
    headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown"
  );
}

/** Kişisel veri minimizasyonu: IP adresleri kayıtlarda yalnızca tuzlu özet olarak tutulur. */
export function hashIp(ip: string): string {
  return createHash("sha256").update(`${getSessionSecret()}:${ip}`).digest("hex").slice(0, 24);
}

/** CSRF koruması: durum değiştiren JSON isteklerinde Origin aynı site olmalıdır. */
export function isSameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return false;
  try {
    return new URL(origin).host === new URL(req.url).host || new URL(origin).host === req.headers.get("host");
  } catch {
    return false;
  }
}

export function sign(value: string): string {
  return createHmac("sha256", getSessionSecret()).update(value).digest("base64url");
}

export function safeEqual(a: string, b: string): boolean {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && timingSafeEqual(ab, bb);
}

/** Hata kayıtlarında hassas alanları gizler. */
const SENSITIVE = /(email|phone|tel|address|line1|line2|tax|card|cvc|token|secret|password|key|iban|name)/i;
export function redact(obj: unknown, depth = 0): unknown {
  if (depth > 4 || obj === null || typeof obj !== "object") return obj;
  if (Array.isArray(obj)) return obj.map((v) => redact(v, depth + 1));
  return Object.fromEntries(
    Object.entries(obj as Record<string, unknown>).map(([k, v]) => [k, SENSITIVE.test(k) ? "[gizlendi]" : redact(v, depth + 1)]),
  );
}

export function logError(scope: string, err: unknown, context?: unknown) {
  console.error(`[${scope}]`, err instanceof Error ? err.message : String(err), context ? JSON.stringify(redact(context)) : "");
}
