import Link from "next/link";
import { requireAdmin } from "@/lib/auth/admin";
import { AdminShell } from "@/components/admin/AdminShell";
import { getStore } from "@/lib/data/store";
import { formatDate, formatPrice } from "@/lib/format";

export const dynamic = "force-dynamic";
import { PO_STATUS } from "@/lib/admin/labels";

export default async function ProductionAdmin() {
  const session = await requireAdmin();
  const store = getStore();
  const [pos, suppliers, orders] = await Promise.all([store.list("production_orders", { order: { column: "created_at", ascending: false } }), store.list("suppliers"), store.list("orders")]);
  return (
    <AdminShell session={session} title="Üretim emirleri">
      <p className="small muted" style={{ marginBottom: 16 }}>Üretim emirleri, ödemesi doğrulanmış siparişlerin detay sayfasından oluşturulur. Üretici bilgileri ve maliyetler müşteriye hiçbir zaman gösterilmez.</p>
      <div className="table-wrap">
        <table className="admin-table">
          <thead><tr><th>No</th><th>Sipariş</th><th>Ürün</th><th className="num">Adet</th><th>Üretici</th><th>Teslim</th><th className="num">Maliyet</th><th>Durum</th></tr></thead>
          <tbody>
            {pos.map((p) => {
              const o = orders.find((x) => x.id === p.order_id);
              return (
                <tr key={p.id}>
                  <td><Link className="link" href={`/admin/uretim/${p.id}`}>{p.number}</Link></td>
                  <td>{o ? <Link className="link" href={`/admin/siparisler/${o.id}`}>{o.number}</Link> : "—"}{o?.is_test && <> <span className="pill">test</span></>}</td>
                  <td className="meta">{p.product_code} · {p.color}</td>
                  <td className="num">{p.qty}</td>
                  <td>{suppliers.find((s) => s.id === p.supplier_id)?.name ?? "—"}</td>
                  <td>{formatDate(p.due_date)}</td>
                  <td className="num">{formatPrice(p.supplier_cost)}</td>
                  <td><span className="pill">{PO_STATUS[p.status]}</span></td>
                </tr>
              );
            })}
            {pos.length === 0 && <tr><td colSpan={8} className="muted">Henüz üretim emri yok.</td></tr>}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}
