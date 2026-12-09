import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { env, isSupabaseConfigured } from "@/config/env";
import { getCurrentUser, getServiceClient } from "@/lib/supabase/server";
import { safeEqual, sign } from "@/lib/server/security";

/**
 * Yönetici kimlik doğrulaması — her zaman SUNUCUDA kontrol edilir.
 * 1) Supabase bağlıysa: Supabase Auth oturumu + profiles.role = 'admin' (veritabanından).
 * 2) Supabase yoksa ve YALNIZCA geliştirme ortamında: ADMIN_DEV_PASSWORD ile imzalı, httpOnly oturum çerezi.
 *    production derlemesinde bu yol tamamen kapalıdır.
 */
export const DEV_COOKIE = "kirilim_admin_dev";
const DEV_TTL_MS = 8 * 60 * 60 * 1000;

export interface AdminSession {
  id: string;
  email: string;
  method: "supabase" | "dev";
}

export function devLoginEnabled() {
  return !isSupabaseConfigured() && !env.isProduction && env.adminDevPassword.length >= 8;
}

export function makeDevToken(now = Date.now()) {
  const payload = `dev.${now + DEV_TTL_MS}`;
  return `${payload}.${sign(payload)}`;
}

export function verifyDevToken(token: string | undefined, now = Date.now()): boolean {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const payload = `${parts[0]}.${parts[1]}`;
  if (!safeEqual(sign(payload), parts[2])) return false;
  return Number(parts[1]) > now;
}

export async function getAdminSession(): Promise<AdminSession | null> {
  if (isSupabaseConfigured()) {
    const user = await getCurrentUser();
    if (!user) return null;
    const { data } = await getServiceClient().from("profiles").select("role").eq("id", user.id).maybeSingle();
    return data?.role === "admin" ? { id: user.id, email: user.email ?? "", method: "supabase" } : null;
  }
  if (!devLoginEnabled()) return null;
  const token = (await cookies()).get(DEV_COOKIE)?.value;
  return verifyDevToken(token) ? { id: "dev-admin", email: "yerel-gelistirici", method: "dev" } : null;
}

export async function requireAdmin(): Promise<AdminSession> {
  const s = await getAdminSession();
  if (!s) redirect("/admin/giris");
  return s;
}

export function checkDevPassword(input: string) {
  return devLoginEnabled() && safeEqual(input, env.adminDevPassword);
}
