import "server-only";

/**
 * Sunucu tarafı ortam yapılandırması. Gizli değerler yalnızca bu modül üzerinden okunur
 * ve "server-only" sayesinde istemci paketine giremez.
 */
const bool = (v: string | undefined, fallback = false) =>
  v === undefined || v === "" ? fallback : v === "true" || v === "1";

export const env = {
  siteUrl: (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, ""),
  isProduction: process.env.NODE_ENV === "production",
  demoMode: bool(process.env.DEMO_MODE, true),
  sessionSecret: process.env.SESSION_SECRET || "",
  supabase: {
    url: process.env.NEXT_PUBLIC_SUPABASE_URL || "",
    anonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "",
    serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY || "",
  },
  adminDevPassword: process.env.ADMIN_DEV_PASSWORD || "",
  payment: {
    provider: (process.env.PAYMENT_PROVIDER || "manual") as "manual" | "iyzico",
    iyzico: {
      mode: (process.env.IYZICO_MODE === "live" ? "live" : "sandbox") as "sandbox" | "live",
      liveEnabled: bool(process.env.IYZICO_LIVE_ENABLED, false),
      apiKey: process.env.IYZICO_API_KEY || "",
      secretKey: process.env.IYZICO_SECRET_KEY || "",
    },
  },
  email: {
    provider: (process.env.EMAIL_PROVIDER || "none") as "none" | "resend",
    resendApiKey: process.env.RESEND_API_KEY || "",
    from: process.env.EMAIL_FROM || "",
    studioNotify: process.env.STUDIO_NOTIFY_EMAIL || "",
  },
};

export const isSupabaseConfigured = () =>
  Boolean(env.supabase.url && env.supabase.anonKey && env.supabase.serviceRoleKey);

/** Yerel JSON deposu yalnızca geliştirmede yazılabilir. */
export const canWriteLocalStore = () => !env.isProduction;

/** Gerçek veri yazabilen bir backend var mı? */
export const hasWritableBackend = () => isSupabaseConfigured() || canWriteLocalStore();

export function getSessionSecret(): string {
  if (env.sessionSecret.length >= 32) return env.sessionSecret;
  if (env.isProduction) {
    throw new Error("SESSION_SECRET tanımlı değil veya 32 karakterden kısa. Üretim ortamında zorunludur.");
  }
  // Yalnızca yerel geliştirme için sabit, açıkça güvensiz bir değer.
  return "dev-only-insecure-session-secret-change-me-0000";
}
