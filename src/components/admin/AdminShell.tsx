import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { AdminNav } from "./AdminNav";
import { adminLogout } from "@/app/admin/actions";
import type { AdminSession } from "@/lib/auth/admin";

export function AdminShell({ session, title, actions, children, flash }: { session: AdminSession; title: string; actions?: React.ReactNode; children: React.ReactNode; flash?: { ok?: string; err?: string } }) {
  return (
    <div className="admin">
      <aside className="admin-side">
        <Link href="/admin" aria-label="Yönetim paneli"><Logo variant="horizontal" tone="light" /></Link>
        <AdminNav />
        <div className="small" style={{ color: "var(--c-mineral)", display: "grid", gap: 8 }}>
          <span>{session.email}{session.method === "dev" ? " · yerel geliştirme oturumu" : ""}</span>
          <form action={adminLogout}><button type="submit" className="link" style={{ color: "var(--c-ivory)" }}>Çıkış yap</button></form>
          <Link href="/" className="link" style={{ color: "var(--c-ivory)" }}>Siteye dön</Link>
        </div>
      </aside>
      <main className="admin-main" id="main">
        <header className="admin-head">
          <h1>{title}</h1>
          {actions && <div className="btn-row">{actions}</div>}
        </header>
        {flash?.ok && <p className="flash" role="status">{flash.ok}</p>}
        {flash?.err && <p className="flash flash--err" role="alert">{flash.err}</p>}
        {children}
      </main>
    </div>
  );
}
