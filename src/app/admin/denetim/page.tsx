import { requireAdmin } from "@/lib/auth/admin";
import { AdminShell } from "@/components/admin/AdminShell";
import { getStore } from "@/lib/data/store";
import { formatDateTime } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AuditAdmin() {
  const session = await requireAdmin();
  const logs = await getStore().list("audit_logs", { order: { column: "created_at", ascending: false }, limit: 300 });
  return (
    <AdminShell session={session} title="İşlem kayıtları">
      <p className="small muted" style={{ marginBottom: 16 }}>Yönetici ve sistem işlemleri değiştirilemez biçimde kaydedilir (veritabanında yalnızca ekleme yapılabilir). Son 300 kayıt.</p>
      <div className="table-wrap">
        <table className="admin-table">
          <thead><tr><th>Zaman</th><th>Kim</th><th>İşlem</th><th>Kayıt</th><th>Ayrıntı</th></tr></thead>
          <tbody>
            {logs.map((l) => (
              <tr key={l.id}><td>{formatDateTime(l.created_at)}</td><td>{l.actor}</td><td className="meta">{l.action}</td><td className="small">{l.entity} {l.entity_id?.slice(0, 8)}</td><td className="small muted">{JSON.stringify(l.data).slice(0, 140)}</td></tr>
            ))}
            {logs.length === 0 && <tr><td colSpan={5} className="muted">Kayıt yok.</td></tr>}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}
