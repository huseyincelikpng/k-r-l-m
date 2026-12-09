import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { env, isSupabaseConfigured } from "@/config/env";

let service: SupabaseClient | null = null;

/** Servis rolü istemcisi — RLS'yi atlar. Yalnızca sunucuda, yetki kontrolünden sonra kullanın. */
export function getServiceClient(): SupabaseClient {
  if (!isSupabaseConfigured()) throw new Error("Supabase yapılandırılmamış");
  if (!service) {
    service = createClient(env.supabase.url, env.supabase.serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return service;
}

/** Kullanıcı oturumuna bağlı istemci (çerezlerden). RLS kullanıcının yetkisiyle uygulanır. */
export async function getUserClient(): Promise<SupabaseClient | null> {
  if (!isSupabaseConfigured()) return null;
  const cookieStore = await cookies();
  return createServerClient(env.supabase.url, env.supabase.anonKey, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (list) => {
        try {
          list.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Server Component içinden çağrıldığında çerez yazılamaz; oturum yenilemesi proxy'de yapılır.
        }
      },
    },
  });
}

export async function getCurrentUser() {
  const client = await getUserClient();
  if (!client) return null;
  const { data } = await client.auth.getUser();
  return data.user ?? null;
}
