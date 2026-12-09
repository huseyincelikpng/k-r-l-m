"use client";
import { useActionState } from "react";
import { adminLogin } from "../actions";

export function AdminLoginForm({ mode }: { mode: "supabase" | "dev" | "disabled" }) {
  const [state, action, pending] = useActionState(adminLogin, null);
  if (mode === "disabled") {
    return (
      <p className="notice notice--danger">
        Yönetici girişi kapalı. Supabase bağlantısı yapılandırılmadan production ortamında yönetim paneline erişilemez.
        Yerel geliştirmede .env.local içinde ADMIN_DEV_PASSWORD (en az 8 karakter) tanımlayın.
      </p>
    );
  }
  return (
    <form action={action} className="form">
      {mode === "supabase" && (
        <div className="field">
          <label htmlFor="a-email">E-posta</label>
          <input id="a-email" name="email" type="email" className="input" autoComplete="username" required />
        </div>
      )}
      <div className="field">
        <label htmlFor="a-pass">{mode === "dev" ? "Yerel geliştirme parolası" : "Parola"}</label>
        <input id="a-pass" name="password" type="password" className="input" autoComplete="current-password" required />
      </div>
      {state?.error && <p className="notice notice--danger" role="alert">{state.error}</p>}
      <button type="submit" className="btn btn--block" data-loading={pending}>Giriş yap</button>
    </form>
  );
}
