import Link from "next/link";
import { requireAdmin } from "@/lib/auth/admin";
import { AdminShell } from "@/components/admin/AdminShell";
import { getStore } from "@/lib/data/store";
import { unitEconomics } from "@/lib/admin/metrics";
import { formatPrice } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function ProfitAdmin() {
  const session = await requireAdmin();
  const store = getStore();
  const [products, costs, orders, items] = await Promise.all([store.list("products", { order: { column: "sort" } }), store.list("product_costs"), store.list("orders"), store.list("order_items")]);
  const paidReal = new Set(orders.filter((o) => !o.is_test && (o.payment_status === "paid" || o.payment_status === "partially_refunded")).map((o) => o.id));
  return (
    <AdminShell session={session} title="Kârlılık">
      <p className="flash">
        <strong>Katkı kârı ≠ net kâr.</strong> Bu sayfa birim başına değişken giderleri düşer: KDV hariç gelir − üretim − ambalaj − kargo − ödeme komisyonu − reklam − diğer.
        Sabit giderler (kira, yazılım, personel), gelir/kurumlar vergisi ve amortisman dahil değildir; muhasebe anlamında net kâr mali müşavir tarafından hesaplanmalıdır.
      </p>
      <section className="panel" style={{ marginBottom: 20 }}>
        <h2>Birim ekonomisi (liste fiyatı üzerinden)</h2>
        <div className="table-wrap">
          <table className="admin-table">
            <thead><tr><th>Ürün</th><th className="num">Satış (KDV dahil)</th><th className="num">KDV</th><th className="num">Net gelir</th><th className="num">Üretim</th><th className="num">Ambalaj</th><th className="num">Kargo</th><th className="num">Komisyon</th><th className="num">Reklam</th><th className="num">Diğer</th><th className="num">Katkı kârı</th><th className="num">Marj</th><th>Kaynak</th></tr></thead>
            <tbody>
              {products.map((p) => {
                const u = unitEconomics(p.base_price, p.tax_rate, costs.find((c) => c.product_id === p.id));
                return (
                  <tr key={p.id}>
                    <td><Link className="link" href={`/admin/urunler/${p.id}`}>{p.code} {p.name}</Link></td>
                    <td className="num">{formatPrice(u.grossPrice)}</td><td className="num">{formatPrice(u.vat)}</td><td className="num">{formatPrice(u.netRevenue)}</td>
                    <td className="num">{formatPrice(u.production)}</td><td className="num">{formatPrice(u.packaging)}</td><td className="num">{formatPrice(u.shipping)}</td>
                    <td className="num">{formatPrice(u.commission)}</td><td className="num">{formatPrice(u.ads)}</td><td className="num">{formatPrice(u.other)}</td>
                    <td className="num"><strong>{formatPrice(u.contribution)}</strong></td><td className="num">%{u.marginPct}</td>
                    <td>{u.isEstimate ? <span className="pill pill--warn">Varsayım</span> : <span className="pill pill--ok">Teklif</span>}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
      <section className="panel">
        <h2>Gerçekleşen satışlar (test siparişleri hariç, ödemesi doğrulanmış)</h2>
        <div className="table-wrap">
          <table className="admin-table">
            <thead><tr><th>Ürün</th><th className="num">Adet</th><th className="num">Ciro (KDV dahil)</th><th className="num">Tahmini katkı kârı</th></tr></thead>
            <tbody>
              {products.map((p) => {
                const its = items.filter((i) => i.product_id === p.id && paidReal.has(i.order_id));
                if (!its.length) return null;
                const qty = its.reduce((s, i) => s + i.qty, 0);
                const rev = its.reduce((s, i) => s + i.line_total, 0);
                const contrib = its.reduce((s, i) => s + unitEconomics(i.unit_price, p.tax_rate, costs.find((c) => c.product_id === p.id)).contribution * i.qty, 0);
                return <tr key={p.id}><td>{p.code} {p.name}</td><td className="num">{qty}</td><td className="num">{formatPrice(rev)}</td><td className="num">{formatPrice(contrib)}</td></tr>;
              })}
              {paidReal.size === 0 && <tr><td colSpan={4} className="muted">Henüz gerçek satış verisi yok. Varsayımsal değerler gerçek satış verisiyle karıştırılmaz.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </AdminShell>
  );
}
