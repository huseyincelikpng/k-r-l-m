import { requireAdmin } from "@/lib/auth/admin";
import { AdminShell } from "@/components/admin/AdminShell";
import { flashFrom } from "@/components/admin/bits";
import { getStore } from "@/lib/data/store";
import { formatPrice } from "@/lib/format";
import { supplierProductSave, supplierSave } from "../actions";
import type { Supplier } from "@/lib/types";

export const dynamic = "force-dynamic";

function SupplierForm({ s }: { s?: Supplier }) {
  const v = (k: keyof Supplier) => (s ? (Array.isArray(s[k]) ? (s[k] as string[]).join(", ") : String(s[k] ?? "")) : "");
  const f = (k: keyof Supplier, label: string) => (
    <div className="field"><label htmlFor={`${s?.id ?? "new"}-${k}`}>{label}</label><input id={`${s?.id ?? "new"}-${k}`} name={k} className="input" defaultValue={v(k)} /></div>
  );
  return (
    <form action={supplierSave} className="admin-form panel">
      <h2>{s ? s.name : "Yeni üretici"}</h2>
      <input type="hidden" name="id" value={s?.id ?? ""} />
      <div className="form-row form-row--3b">{f("name", "Firma adı")}{f("contact_person", "Yetkili kişi")}{f("phone", "Telefon")}</div>
      <div className="form-row form-row--3b">{f("email", "E-posta")}{f("avg_lead_days", "Ortalama süre (gün)")}{f("address", "Adres")}</div>
      <div className="form-row form-row--2">{f("methods", "Üretim yöntemleri (virgülle)")}{f("materials", "Malzeme seçenekleri (virgülle)")}</div>
      <div className="form-row form-row--2">{f("unit_price_note", "Tekli üretim fiyat notu")}{f("batch_price_note", "Adetli üretim fiyat notu")}</div>
      <div className="field"><label htmlFor={`${s?.id ?? "new"}-notes`}>Üretim notları</label><textarea id={`${s?.id ?? "new"}-notes`} name="notes" className="textarea" defaultValue={s?.notes ?? ""} /></div>
      <label className="check"><input type="checkbox" name="active" defaultChecked={s?.active ?? true} /><span>Aktif</span></label>
      <button className="btn btn--small" type="submit" style={{ justifySelf: "start" }}>Kaydet</button>
    </form>
  );
}

export default async function SuppliersAdmin({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const session = await requireAdmin();
  const store = getStore();
  const [suppliers, sp, products] = await Promise.all([store.list("suppliers"), store.list("supplier_products"), store.list("products", { order: { column: "sort" } })]);
  return (
    <AdminShell session={session} title="Üreticiler" flash={flashFrom(await searchParams)}>
      <p className="small muted" style={{ marginBottom: 16 }}>Üretici adları, adresleri, maliyetleri ve teknik dosyalar özeldir; müşteri arayüzünde hiçbir yerde gösterilmez. Teknik çizim dosyaları ürün düzenleme sayfasından yüklenir.</p>
      <div className="panel-grid panel-grid--2">
        <div className="panel-grid">
          {suppliers.map((s) => <SupplierForm key={s.id} s={s} />)}
          <SupplierForm />
        </div>
        <div className="panel-grid">
          <section className="panel">
            <h2>Ürün bazlı üretim fiyatları</h2>
            <div className="table-wrap">
              <table className="admin-table">
                <thead><tr><th>Üretici</th><th>Ürün</th><th className="num">Birim</th><th>Adetli</th><th className="num">Süre</th></tr></thead>
                <tbody>
                  {sp.map((x) => (
                    <tr key={x.id}>
                      <td>{suppliers.find((s) => s.id === x.supplier_id)?.name}</td>
                      <td className="meta">{products.find((p) => p.id === x.product_id)?.code}</td>
                      <td className="num">{formatPrice(x.unit_cost)}</td>
                      <td className="small">{x.batch_costs.map((b) => `${b.min_qty}+: ${formatPrice(b.unit_cost)}`).join(" · ") || "—"}</td>
                      <td className="num">{x.lead_days} g</td>
                    </tr>
                  ))}
                  {sp.length === 0 && <tr><td colSpan={5} className="muted">Kayıt yok.</td></tr>}
                </tbody>
              </table>
            </div>
            <form action={supplierProductSave} className="admin-form">
              <div className="form-row form-row--2">
                <div className="field"><label htmlFor="spp-s">Üretici</label><select id="spp-s" name="supplier_id" className="select">{suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></div>
                <div className="field"><label htmlFor="spp-p">Ürün</label><select id="spp-p" name="product_id" className="select">{products.map((p) => <option key={p.id} value={p.id}>{p.code} {p.name}</option>)}</select></div>
              </div>
              <div className="form-row form-row--2">
                <div className="field"><label htmlFor="spp-u">Tekli birim maliyet (TL)</label><input id="spp-u" name="unit_cost" className="input" /></div>
                <div className="field"><label htmlFor="spp-l">Üretim süresi (gün)</label><input id="spp-l" name="lead_days" className="input" type="number" /></div>
              </div>
              <div className="field"><label htmlFor="spp-b">Adetli fiyatlar (her satır “adet: TL”)</label><textarea id="spp-b" name="batch_costs" className="textarea" placeholder={"10: 650\n50: 540"} /></div>
              <button className="btn btn--small" type="submit" style={{ justifySelf: "start" }}>Kaydet</button>
            </form>
          </section>
        </div>
      </div>
    </AdminShell>
  );
}
