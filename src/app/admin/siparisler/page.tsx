import Link from "next/link";
import { requireAdmin } from "@/lib/auth/admin";
import { AdminShell } from "@/components/admin/AdminShell";
import { PaymentPill, StatusPill } from "@/components/admin/bits";
import { getStore } from "@/lib/data/store";
import { ORDER_STATUS_LABEL } from "@/lib/orders/status";
import { formatDateTime, formatPrice } from "@/lib/format";
import type { OrderStatus } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function OrdersAdmin({ searchParams }: { searchParams: Promise<{ q?: string; durum?: string; odeme?: string; test?: string }> }) {
  const session = await requireAdmin();
  const sp = await searchParams;
  let orders = await getStore().list("orders", { order: { column: "created_at", ascending: false } });
  const q = (sp.q ?? "").trim().toLocaleLowerCase("tr-TR");
  if (q) orders = orders.filter((o) => [o.number, o.customer_email, o.customer_name, o.customer_phone].some((f) => f.toLocaleLowerCase("tr-TR").includes(q)));
  if (sp.durum) orders = orders.filter((o) => o.status === sp.durum);
  if (sp.odeme) orders = orders.filter((o) => o.payment_status === sp.odeme);
  if (sp.test === "0") orders = orders.filter((o) => !o.is_test);
  if (sp.test === "1") orders = orders.filter((o) => o.is_test);

  return (
    <AdminShell session={session} title="Siparişler">
      <form className="admin-form" method="get" style={{ marginBottom: 20 }}>
        <div className="form-row form-row--4">
          <div className="field"><label htmlFor="q">Ara</label><input id="q" name="q" className="input" defaultValue={sp.q} placeholder="No, e-posta, ad, telefon" /></div>
          <div className="field"><label htmlFor="durum">Durum</label>
            <select id="durum" name="durum" className="select" defaultValue={sp.durum ?? ""}>
              <option value="">Tümü</option>
              {Object.entries(ORDER_STATUS_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>
          <div className="field"><label htmlFor="odeme">Ödeme</label>
            <select id="odeme" name="odeme" className="select" defaultValue={sp.odeme ?? ""}>
              <option value="">Tümü</option><option value="awaiting_link">Bağlantı iletilecek</option><option value="pending">Bekleniyor</option><option value="paid">Ödendi</option><option value="failed">Başarısız</option><option value="refunded">İade</option>
            </select>
          </div>
          <div className="field"><label htmlFor="test">Kayıt türü</label>
            <select id="test" name="test" className="select" defaultValue={sp.test ?? ""}><option value="">Tümü</option><option value="0">Gerçek</option><option value="1">Test</option></select>
          </div>
        </div>
        <div className="btn-row"><button className="btn btn--small" type="submit">Filtrele</button><Link href="/admin/siparisler" className="btn btn--ghost btn--small">Temizle</Link></div>
      </form>
      <div className="table-wrap">
        <table className="admin-table">
          <thead><tr><th>No</th><th>Müşteri</th><th>Durum</th><th>Ödeme</th><th className="num">Toplam</th><th>Kargo</th><th>Tarih</th></tr></thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id}>
                <td><Link className="link" href={`/admin/siparisler/${o.id}`}>{o.number}</Link>{o.is_test && <> <span className="pill">test</span></>}</td>
                <td>{o.customer_name}<br /><span className="muted">{o.customer_email}</span></td>
                <td><StatusPill status={o.status as OrderStatus} /></td>
                <td><PaymentPill status={o.payment_status} /></td>
                <td className="num">{formatPrice(o.total)}</td>
                <td>{o.tracking_code ? <span className="meta">{o.carrier} {o.tracking_code}</span> : "—"}</td>
                <td>{formatDateTime(o.created_at)}</td>
              </tr>
            ))}
            {orders.length === 0 && <tr><td colSpan={7} className="muted">Sonuç yok.</td></tr>}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}
