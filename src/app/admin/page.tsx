import Link from "next/link";
import { requireAdmin } from "@/lib/auth/admin";
import { AdminShell } from "@/components/admin/AdminShell";
import { PaymentPill, StatusPill } from "@/components/admin/bits";
import { getStore } from "@/lib/data/store";
import { dashboardMetrics } from "@/lib/admin/metrics";
import { formatDateTime, formatPrice } from "@/lib/format";
import { env, isSupabaseConfigured } from "@/config/env";
import { paymentSetupStatus } from "@/lib/payments";
import { isEmailConfigured } from "@/lib/notify";

export const dynamic = "force-dynamic";

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ test?: string }> }) {
  const session = await requireAdmin();
  const includeTest = (await searchParams).test === "1";
  const store = getStore();
  const [allOrders, items, products, costs, trade, contact] = await Promise.all([
    store.list("orders", { order: { column: "created_at", ascending: false } }),
    store.list("order_items"),
    store.list("products"),
    store.list("product_costs"),
    store.list("trade_requests", { eq: { status: "new" } }),
    store.list("contact_requests", { eq: { status: "new" } }),
  ]);
  const orders = includeTest ? allOrders : allOrders.filter((o) => !o.is_test);
  const orderIds = new Set(orders.map((o) => o.id));
  const m = dashboardMetrics(orders, items.filter((i) => orderIds.has(i.order_id)), products, costs);
  const pay = paymentSetupStatus();
  const testCount = allOrders.filter((o) => o.is_test).length;

  const stats: [string, string, string?][] = [
    ["Toplam sipariş", String(m.totalOrders)],
    ["Gerçekleşen ciro", formatPrice(m.revenue), "Ödemesi doğrulanmış, KDV dahil"],
    ["Ödeme bekleyen", String(m.awaitingPayment)],
    ["Üretimdeki siparişler", String(m.inProduction)],
    ["Geciken siparişler", String(m.delayed), "Tahmini süreyi aşanlar dahil"],
    ["Kargolanacak", String(m.toShip)],
    ["İadeler", String(m.returns)],
    ["Tahmini katkı kârı", formatPrice(m.contribution), "Ödenmiş siparişler · net kâr değildir"],
  ];

  return (
    <AdminShell
      session={session}
      title="Dashboard"
      actions={<Link href={includeTest ? "/admin" : "/admin?test=1"} className="btn btn--secondary btn--small">{includeTest ? "Test siparişlerini gizle" : `Test siparişlerini dahil et (${testCount})`}</Link>}
    >
      {!includeTest && testCount > 0 && <p className="flash">Metrikler {testCount} test siparişini içermiyor. Gerçek ve test verileri ayrı tutulur.</p>}
      <section className="stat-grid" aria-label="Özet">
        {stats.map(([l, v, h]) => (
          <div className="stat" key={l}><span className="stat__label">{l}</span><span className="stat__value">{v}</span>{h && <span className="stat__hint">{h}</span>}</div>
        ))}
      </section>

      <div className="panel-grid panel-grid--3">
        <section className="panel">
          <h2>Son siparişler</h2>
          <div className="table-wrap">
            <table className="admin-table">
              <thead><tr><th>No</th><th>Müşteri</th><th>Durum</th><th>Ödeme</th><th className="num">Toplam</th><th>Tarih</th></tr></thead>
              <tbody>
                {allOrders.slice(0, 8).map((o) => (
                  <tr key={o.id}>
                    <td><Link className="link" href={`/admin/siparisler/${o.id}`}>{o.number}</Link>{o.is_test && <> <span className="pill">test</span></>}</td>
                    <td>{o.customer_name}</td>
                    <td><StatusPill status={o.status} /></td>
                    <td><PaymentPill status={o.payment_status} /></td>
                    <td className="num">{formatPrice(o.total)}</td>
                    <td>{formatDateTime(o.created_at)}</td>
                  </tr>
                ))}
                {allOrders.length === 0 && <tr><td colSpan={6} className="muted">Henüz sipariş yok.</td></tr>}
              </tbody>
            </table>
          </div>
        </section>
        <div className="panel-grid">
          <section className="panel">
            <h2>Sistem durumu</h2>
            <ul className="status-list">
              <li><span>Veritabanı</span>{isSupabaseConfigured() ? <span className="pill pill--ok">Supabase</span> : <span className="pill pill--warn">Yerel geliştirme deposu</span>}</li>
              <li><span>Ödeme</span><span className={`pill ${pay.active === "iyzico" ? "pill--ok" : "pill--warn"}`}>{pay.active === "iyzico" ? `iyzico · ${pay.iyzico.mode}` : "Manuel bağlantı"}</span></li>
              {pay.configured === "iyzico" && !pay.iyzico.ready && <li className="small muted">{pay.iyzico.reason}</li>}
              <li><span>E-posta bildirimi</span>{isEmailConfigured() ? <span className="pill pill--ok">Bağlı</span> : <span className="pill pill--warn">Bağlı değil</span>}</li>
              <li><span>Demo modu</span>{env.demoMode ? <span className="pill pill--warn">Açık</span> : <span className="pill pill--ok">Kapalı</span>}</li>
            </ul>
          </section>
          <section className="panel">
            <h2>En çok talep edilen ürünler</h2>
            <ul className="status-list">
              {m.topProducts.map((p) => <li key={p.code}><span>{p.name} <span className="meta muted">{p.code}</span></span><span>{p.qty} adet</span></li>)}
              {m.topProducts.length === 0 && <li className="muted">Veri yok.</li>}
            </ul>
          </section>
          <section className="panel">
            <h2>Bekleyen talepler</h2>
            <p className="small">{trade.length} profesyonel / özel tasarım · {contact.length} iletişim mesajı</p>
            <Link href="/admin/talepler" className="link small">Taleplere git</Link>
          </section>
        </div>
      </div>
    </AdminShell>
  );
}
