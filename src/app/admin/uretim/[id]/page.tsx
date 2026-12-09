import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth/admin";
import { AdminShell } from "@/components/admin/AdminShell";
import { flashFrom } from "@/components/admin/bits";
import { getStore } from "@/lib/data/store";
import { formatDate, formatPrice } from "@/lib/format";
import { kurusToInput } from "@/lib/money";
import { brand } from "@/config/brand";
import { productionOrderUpdate } from "../../actions";
import { PrintButton } from "@/components/admin/PrintButton";
import { PO_STATUS } from "@/lib/admin/labels";

export const dynamic = "force-dynamic";

export default async function ProductionSlip({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | undefined>> }) {
  const session = await requireAdmin();
  const { id } = await params;
  const store = getStore();
  const po = await store.get("production_orders", id);
  if (!po) notFound();
  const [order, suppliers, product, file] = await Promise.all([
    po.order_id ? store.get("orders", po.order_id) : null,
    store.list("suppliers"),
    store.get("products", po.product_id),
    po.cut_file_id ? store.get("production_files", po.cut_file_id) : null,
  ]);
  const supplier = suppliers.find((s) => s.id === po.supplier_id);

  return (
    <AdminShell session={session} title={`Üretim emri ${po.number}`} flash={flashFrom(await searchParams)} actions={<><PrintButton /><Link href="/admin/uretim" className="btn btn--ghost btn--small">← Üretim emirleri</Link></>}>
      <div className="panel-grid panel-grid--3">
        {/* Yazdırılabilir fiş: müşteri kişisel verisi içermez */}
        <article className="slip">
          <header style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
            <h1>{brand.fullName} — ÜRETİM FİŞİ</h1>
            <span className="meta">{po.number}</span>
          </header>
          {order?.is_test && <p style={{ border: "2px solid #8a2b1d", padding: 8, color: "#8a2b1d" }}>TEST SİPARİŞİ — ÜRETİLMEMELİDİR</p>}
          <table>
            <tbody>
              <tr><th>Sipariş numarası</th><td>{order?.number ?? "—"}</td></tr>
              <tr><th>Ürün kodu</th><td>{po.product_code} — {product?.name}</td></tr>
              <tr><th>Adet</th><td>{po.qty}</td></tr>
              <tr><th>Renk</th><td>{po.color}</td></tr>
              <tr><th>Malzeme / kalınlık</th><td>{product?.material} {po.thickness_mm ? `· ${po.thickness_mm} mm` : ""}</td></tr>
              <tr><th>Ölçüler</th><td>{po.dimensions}</td></tr>
              <tr><th>Kesim dosyası</th><td>{file ? `${file.filename} (stüdyo tarafından ayrıca iletilir)` : "Eklenmedi"}</td></tr>
              <tr><th>Büküm talimatları</th><td>{po.bending_instructions || "—"}</td></tr>
              <tr><th>Montaj talimatları</th><td>{po.assembly_instructions || "—"}</td></tr>
              <tr><th>Yüzey bitişi</th><td>{po.finish || "—"}</td></tr>
              <tr><th>Kalite kontrol kriterleri</th><td>{po.qc_criteria || "—"}</td></tr>
              <tr><th>Üretim teslim tarihi</th><td>{formatDate(po.due_date)}</td></tr>
              <tr><th>Üretici</th><td>{supplier?.name ?? "—"}</td></tr>
              <tr><th>Üreticiye ödenecek tutar</th><td>{formatPrice(po.supplier_cost)}</td></tr>
              {po.notes && <tr><th>Notlar</th><td>{po.notes}</td></tr>}
            </tbody>
          </table>
          <p className="small" style={{ color: "#666" }}>Bu fiş gizlidir; müşteri bilgisi içermez. Tasarım ve teknik dosyalar {brand.fullName}'ya aittir ve üçüncü kişilerle paylaşılamaz.</p>
        </article>

        <form action={productionOrderUpdate} className="admin-form panel no-print">
          <h2>Düzenle</h2>
          <input type="hidden" name="id" value={po.id} />
          <div className="field"><label htmlFor="po-st">Durum</label><select id="po-st" name="status" className="select" defaultValue={po.status}>{Object.entries(PO_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
          <div className="field"><label htmlFor="po-sup">Üretici</label><select id="po-sup" name="supplier_id" className="select" defaultValue={po.supplier_id ?? ""}><option value="">Seçilmedi</option>{suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></div>
          <div className="form-row form-row--2">
            <div className="field"><label htmlFor="po-due">Teslim tarihi</label><input id="po-due" type="date" name="due_date" className="input" defaultValue={po.due_date ?? ""} /></div>
            <div className="field"><label htmlFor="po-cost">Üretici tutarı (TL)</label><input id="po-cost" name="supplier_cost" className="input" defaultValue={kurusToInput(po.supplier_cost)} /></div>
          </div>
          <div className="field"><label htmlFor="po-th">Kalınlık (mm)</label><input id="po-th" name="thickness_mm" className="input" defaultValue={po.thickness_mm ?? ""} /></div>
          {(["bending_instructions", "assembly_instructions", "finish", "qc_criteria", "notes"] as const).map((k) => (
            <div className="field" key={k}><label htmlFor={`po-${k}`}>{{ bending_instructions: "Büküm", assembly_instructions: "Montaj", finish: "Yüzey bitişi", qc_criteria: "Kalite kontrol", notes: "Notlar" }[k]}</label><textarea id={`po-${k}`} name={k} className="textarea" defaultValue={po[k]} /></div>
          ))}
          <button className="btn btn--small" type="submit" style={{ justifySelf: "start" }}>Kaydet</button>
        </form>
      </div>
    </AdminShell>
  );
}
