import "server-only";
import { NextResponse } from "next/server";
import type { z } from "zod";
import { BackendUnavailableError } from "@/lib/data/store";
import { clientIp, isSameOrigin, logError, rateLimit } from "./security";

export function json(data: unknown, status = 200, headers?: HeadersInit) {
  return NextResponse.json(data, { status, headers: { "Cache-Control": "no-store", ...headers } });
}

export function fail(error: string, status = 400, fieldErrors?: Record<string, string>) {
  return json({ error, fieldErrors }, status);
}

export function zodFieldErrors(err: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of err.issues) {
    const key = issue.path.join(".") || "_";
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}

/**
 * Ortak koruma: aynı kaynak kontrolü + hız sınırı. Başarısızsa yanıt döner, aksi halde null.
 */
export function guard(req: Request, scope: string, limit = 10, windowMs = 60_000) {
  if (!isSameOrigin(req)) return fail("Geçersiz istek kaynağı.", 403);
  const rl = rateLimit(`${scope}:${clientIp(req.headers)}`, limit, windowMs);
  if (!rl.ok) return json({ error: "Çok fazla istek gönderildi. Lütfen biraz sonra tekrar deneyin." }, 429, { "Retry-After": String(rl.retryAfter) });
  return null;
}

export function handleError(scope: string, err: unknown, context?: unknown) {
  if (err instanceof BackendUnavailableError) return fail(err.message, 503);
  logError(scope, err, context);
  return fail("Beklenmeyen bir hata oluştu. Lütfen daha sonra tekrar deneyin.", 500);
}
