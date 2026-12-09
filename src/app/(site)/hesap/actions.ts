"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { headers } from "next/headers";
import { env, isSupabaseConfigured } from "@/config/env";
import { getUserClient } from "@/lib/supabase/server";
import { clientIp, rateLimit } from "@/lib/server/security";

export async function requestMagicLink(_: unknown, fd: FormData): Promise<{ ok: boolean; message: string }> {
  if (!isSupabaseConfigured()) return { ok: false, message: "Müşteri hesapları henüz etkin değil." };
  const h = await headers();
  if (!rateLimit(`magic:${clientIp(h)}`, 5, 15 * 60_000).ok) return { ok: false, message: "Çok fazla deneme. Lütfen biraz sonra tekrar deneyin." };
  const parsed = z.email().safeParse(String(fd.get("email") ?? "").trim().toLowerCase());
  if (!parsed.success) return { ok: false, message: "Geçerli bir e-posta adresi girin." };
  const client = await getUserClient();
  const { error } = await client!.auth.signInWithOtp({
    email: parsed.data,
    options: { emailRedirectTo: `${env.siteUrl}/auth/callback?next=/hesap`, shouldCreateUser: true },
  });
  // Hesabın varlığını sızdırmamak için her durumda aynı mesaj
  if (error) console.error("[auth] otp", error.message);
  return { ok: true, message: "Bu adres için bir giriş bağlantısı gönderildi. E-postanızı kontrol edin." };
}

export async function signOut() {
  const client = await getUserClient();
  await client?.auth.signOut();
  redirect("/hesap");
}
