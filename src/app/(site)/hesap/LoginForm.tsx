"use client";
import { useActionState } from "react";
import { requestMagicLink } from "./actions";

export function LoginForm() {
  const [state, action, pending] = useActionState(requestMagicLink, null);
  if (state?.ok) return <p className="notice notice--success" role="status">{state.message}</p>;
  return (
    <form action={action} className="form">
      <div className="field">
        <label htmlFor="login-email">E-posta</label>
        <input id="login-email" name="email" type="email" className="input" autoComplete="email" required />
        <p className="field__hint">Şifre gerekmez; e-postanıza tek kullanımlık bir giriş bağlantısı gönderilir.</p>
      </div>
      {state && !state.ok && <p className="notice notice--danger" role="alert">{state.message}</p>}
      <button type="submit" className="btn" data-loading={pending} style={{ justifySelf: "start" }}>Giriş bağlantısı gönder</button>
    </form>
  );
}
