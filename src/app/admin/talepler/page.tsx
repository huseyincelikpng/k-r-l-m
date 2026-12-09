import { requireAdmin } from "@/lib/auth/admin";
import { AdminShell } from "@/components/admin/AdminShell";
import { flashFrom } from "@/components/admin/bits";
import { getStore } from "@/lib/data/store";
import { formatDateTime } from "@/lib/format";
import { kurusToInput } from "@/lib/money";
import { requestUpdate } from "../actions";

export const dynamic = "force-dynamic";
const TRADE_STATUS: Record<string, string> = { new: "Yeni", in_review: "İnceleniyor", quoted: "Teklif verildi", won: "Kazanıldı", lost: "Kaybedildi", closed: "Kapandı" };

export default async function RequestsAdmin({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const session = await requireAdmin();
  const store = getStore();
  const [trade, contact] = await Promise.all([
    store.list("trade_requests", { order: { column: "created_at", ascending: false } }),
    store.list("contact_requests", { order: { column: "created_at", ascending: false } }),
  ]);
  return (
    <AdminShell session={session} title="Talepler" flash={flashFrom(await searchParams)}>
      <p className="small muted" style={{ marginBottom: 16 }}>Özel üretim taleplerine otomatik fiyat verilmez. Teklif tutarını buraya kaydedin ve müşteriye yazılı olarak iletin.</p>
      <div className="panel-grid">
        <section className="panel">
          <h2>Profesyonel ve özel tasarım talepleri ({trade.length})</h2>
          {trade.map((t) => (
            <form key={t.id} action={requestUpdate} className="admin-form" style={{ borderTop: "1px solid var(--c-line)", paddingTop: 16 }}>
              <input type="hidden" name="id" value={t.id} /><input type="hidden" name="type" value="trade" />
              <p className="small"><strong>{t.name}</strong>{t.company && ` · ${t.company}`} · <a className="link" href={`mailto:${t.email}`}>{t.email}</a>{t.phone && ` · ${t.phone}`}<br />
                <span className="pill">{t.kind === "custom" ? "Özel tasarım" : "Profesyonel"}</span> {t.project_type} · adet: {t.quantity || "—"} · {formatDateTime(t.created_at)}</p>
              {t.products && <p className="small muted">Ürünler: {t.products}</p>}
              <p className="small" style={{ whiteSpace: "pre-wrap" }}>{t.message}</p>
              {t.file_path && <a className="link small" href={`/api/admin/files/${t.id}?type=trade`}>Referans dosyasını indir</a>}
              <div className="form-row form-row--3b">
                <div className="field"><label htmlFor={`ts-${t.id}`}>Durum</label><select id={`ts-${t.id}`} name="status" className="select" defaultValue={t.status}>{Object.entries(TRADE_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
                <div className="field"><label htmlFor={`tq-${t.id}`}>Teklif tutarı (TL, KDV dahil)</label><input id={`tq-${t.id}`} name="quote_amount" className="input" defaultValue={kurusToInput(t.quote_amount)} /></div>
                <div className="field"><label htmlFor={`tn-${t.id}`}>İç not</label><input id={`tn-${t.id}`} name="admin_note" className="input" defaultValue={t.admin_note} /></div>
              </div>
              <button className="btn btn--secondary btn--small" type="submit" style={{ justifySelf: "start" }}>Kaydet</button>
            </form>
          ))}
          {trade.length === 0 && <p className="small muted">Talep yok.</p>}
        </section>
        <section className="panel">
          <h2>İletişim mesajları ({contact.length})</h2>
          {contact.map((c) => (
            <form key={c.id} action={requestUpdate} className="admin-form" style={{ borderTop: "1px solid var(--c-line)", paddingTop: 16 }}>
              <input type="hidden" name="id" value={c.id} /><input type="hidden" name="type" value="contact" />
              <p className="small"><strong>{c.subject}</strong> · {c.name} · <a className="link" href={`mailto:${c.email}`}>{c.email}</a> · {formatDateTime(c.created_at)}</p>
              <p className="small" style={{ whiteSpace: "pre-wrap" }}>{c.message}</p>
              <div className="btn-row">
                <select name="status" className="select" defaultValue={c.status} aria-label="Durum" style={{ maxWidth: 200 }}><option value="new">Yeni</option><option value="answered">Yanıtlandı</option><option value="closed">Kapandı</option></select>
                <button className="btn btn--secondary btn--small" type="submit">Kaydet</button>
              </div>
            </form>
          ))}
          {contact.length === 0 && <p className="small muted">Mesaj yok.</p>}
        </section>
      </div>
    </AdminShell>
  );
}
