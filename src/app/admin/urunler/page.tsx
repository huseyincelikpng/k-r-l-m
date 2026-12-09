import Link from "next/link";
import { requireAdmin } from "@/lib/auth/admin";
import { AdminShell } from "@/components/admin/AdminShell";
import { flashFrom } from "@/components/admin/bits";
import { getStore } from "@/lib/data/store";
import { formatPrice } from "@/lib/format";

export const dynamic = "force-dynamic";
const READY: Record<string, string> = { concept: "Konsept", prototype: "Prototip", approved: "Onaylı" };
const STATUS: Record<string, string> = { draft: "Taslak", published: "Yayında", archived: "Arşiv" };

export default async function ProductsAdmin({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const session = await requireAdmin();
  const store = getStore();
  const [products, variants] = await Promise.all([store.list("products", { order: { column: "sort" } }), store.list("product_variants")]);
  return (
    <AdminShell session={session} title="Ürünler" flash={flashFrom(await searchParams)} actions={<Link href="/admin/urunler/yeni" className="btn btn--small">Yeni ürün</Link>}>
      <p className="small muted" style={{ marginBottom: 16 }}>Yalnızca “Yayında” ve üretilebilirliği “Onaylı” ürünler satışa açılır. Konsept/prototip ürünlerde müşteriye talep formu gösterilir.</p>
      <div className="table-wrap">
        <table className="admin-table">
          <thead><tr><th>Kod</th><th>Ad</th><th>Durum</th><th>Üretilebilirlik</th><th>Tür</th><th className="num">Fiyat</th><th className="num">Varyant</th><th /></tr></thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id}>
                <td className="meta">{p.code}</td>
                <td>{p.name}<br /><span className="muted">{p.subtitle}</span>{p.is_demo && <> <span className="pill">demo</span></>}</td>
                <td><span className={`pill ${p.status === "published" ? "pill--ok" : ""}`}>{STATUS[p.status]}</span></td>
                <td><span className={`pill ${p.readiness === "approved" ? "pill--ok" : "pill--info"}`}>{READY[p.readiness]}</span></td>
                <td>{p.fulfillment === "made_to_order" ? "Sipariş üzerine" : `Stok (${p.stock})`}</td>
                <td className="num">{formatPrice(p.base_price)}</td>
                <td className="num">{variants.filter((v) => v.product_id === p.id).length}</td>
                <td><Link className="link" href={`/admin/urunler/${p.id}`}>Düzenle</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}
