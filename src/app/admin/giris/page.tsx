import { redirect } from "next/navigation";
import { Logo } from "@/components/brand/Logo";
import { isSupabaseConfigured } from "@/config/env";
import { devLoginEnabled, getAdminSession } from "@/lib/auth/admin";
import { AdminLoginForm } from "./LoginForm";

export const metadata = { title: "Giriş" };
export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  if (await getAdminSession()) redirect("/admin");
  const mode = isSupabaseConfigured() ? "supabase" : devLoginEnabled() ? "dev" : "disabled";
  return (
    <main className="admin-login">
      <div className="admin-login__box">
        <Logo variant="vertical" />
        <h1 className="eyebrow" style={{ textAlign: "center" }}>Yönetim paneli</h1>
        {mode === "dev" && <p className="notice notice--amber small">Yerel geliştirme modu: Supabase bağlı değil. Veriler .data/dev-store.json dosyasına yazılır. Bu giriş yöntemi production derlemesinde çalışmaz.</p>}
        <AdminLoginForm mode={mode} />
      </div>
    </main>
  );
}
