import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth/admin";
import { AdminShell } from "@/components/admin/AdminShell";
import { flashFrom } from "@/components/admin/bits";
import { getStore } from "@/lib/data/store";
import { kurusToInput } from "@/lib/money";
import { formatPrice } from "@/lib/format";
import { unitEconomics } from "@/lib/admin/metrics";
import { imageDelete, imageSave, productSave, productionFileUpload, variantSave } from "../../actions";
import type { Product } from "@/lib/types";

export const dynamic = "force-dynamic";

const EMPTY: Product = {
  id: "", slug: "", code: "", name: "", subtitle: "", collection_id: "", category_id: "", story: "", material: "", finish: "",
  dimensions: { width_mm: 0, height_mm: 0, depth_mm: 0 }, weight_g: 0, production_method: "", care: "", box_contents: "", limitations: "",
  lead_time_min_days: 7, lead_time_max_days: 14, base_price: 0, tax_rate: 20, fulfillment: "made_to_order", stock: 0, status: "draft",
  readiness: "concept", featured: false, sort: 0, is_demo: false, seo_title: null, seo_description: null, created_at: "", updated_at: "",
};

function T({ name, label, value, type = "text", ...rest }: { name: string; label: string; value?: string | number | null; type?: string } & Omit<React.InputHTMLAttributes<HTMLInputElement>, "value">) {
  return <div className="field"><label htmlFor={`f-${name}`}>{label}</label><input id={`f-${name}`} name={name} type={type} className="input" defaultValue={value ?? ""} {...rest} /></div>;
}
function A({ name, label, value }: { name: string; label: string; value?: string }) {
  return <div className="field"><label htmlFor={`f-${name}`}>{label}</label><textarea id={`f-${name}`} name={name} className="textarea" defaultValue={value ?? ""} /></div>;
}

export default async function ProductEdit({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | undefined>> }) {
  const session = await requireAdmin();
  const { id } = await params;
  const store = getStore();
  const isNew = id === "yeni";
  const product = isNew ? EMPTY : await store.get("products", id);
  if (!product) notFound();
  const [collections, categories, variants, images, cost, files] = await Promise.all([
    store.list("collections"),
    store.list("categories"),
    isNew ? [] : store.list("product_variants", { eq: { product_id: id }, order: { column: "sort" } }),
    isNew ? [] : store.list("product_images", { eq: { product_id: id }, order: { column: "sort" } }),
    isNew ? null : store.findOne("product_costs", { product_id: id }),
    isNew ? [] : store.list("production_files", { eq: { product_id: id } }),
  ]);
  const ue = unitEconomics(product.base_price, product.tax_rate, cost ?? undefined);

  return (
    <AdminShell session={session} title={isNew ? "Yeni ürün" : `${product.name} · ${product.code}`} flash={flashFrom(await searchParams)} actions={<>{!isNew && product.status === "published" && <Link href={`/objeler/${product.slug}`} className="btn btn--ghost btn--small" target="_blank">Sitede gör</Link>}<Link href="/admin/urunler" className="btn btn--ghost btn--small">← Ürünler</Link></>}>
      <form action={productSave} className="admin-form panel-grid panel-grid--3">
        <input type="hidden" name="id" value={isNew ? "" : product.id} />
        <div className="panel-grid">
          <section className="panel">
            <h2>Temel bilgiler</h2>
            <div className="form-row form-row--4">
              <T name="name" label="Ürün adı" value={product.name} required />
              <T name="code" label="Ürün kodu" value={product.code} placeholder="RF-007" required />
              <T name="slug" label="URL (slug)" value={product.slug} placeholder="otomatik" />
              <T name="sort" label="Sıra" type="number" value={product.sort} />
            </div>
            <T name="subtitle" label="Kısa tanım" value={product.subtitle} />
            <div className="form-row form-row--2">
              <div className="field"><label htmlFor="f-col">Koleksiyon</label><select id="f-col" name="collection_id" className="select" defaultValue={product.collection_id}>{collections.map((c) => <option key={c.id} value={c.id}>{c.name} {c.code}</option>)}</select></div>
              <div className="field"><label htmlFor="f-cat">Obje türü</label><select id="f-cat" name="category_id" className="select" defaultValue={product.category_id}>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
            </div>
            <A name="story" label="Tasarım hikâyesi" value={product.story} />
          </section>
          <section className="panel">
            <h2>Malzeme ve ölçüler</h2>
            <div className="form-row form-row--2"><T name="material" label="Malzeme" value={product.material} /><T name="finish" label="Yüzey bitişi" value={product.finish} /></div>
            <div className="form-row form-row--4">
              <T name="width_mm" label="Genişlik (mm)" type="number" value={product.dimensions.width_mm} />
              <T name="height_mm" label="Yükseklik (mm)" type="number" value={product.dimensions.height_mm} />
              <T name="depth_mm" label="Derinlik (mm)" type="number" value={product.dimensions.depth_mm} />
              <T name="weight_g" label="Ağırlık (g)" type="number" value={product.weight_g} />
            </div>
            <T name="production_method" label="Üretim yöntemi" value={product.production_method} />
            <A name="care" label="Bakım talimatları" value={product.care} />
            <A name="box_contents" label="Kutu içeriği" value={product.box_contents} />
            <A name="limitations" label="Kullanım sınırlamaları" value={product.limitations} />
          </section>
          <section className="panel">
            <h2>SEO</h2>
            <T name="seo_title" label="Meta başlık (boşsa otomatik)" value={product.seo_title} />
            <T name="seo_description" label="Meta açıklama (boşsa hikâyeden)" value={product.seo_description} maxLength={170} />
          </section>
        </div>
        <div className="panel-grid">
          <section className="panel">
            <h2>Yayın ve satış</h2>
            <div className="form-row form-row--2">
              <div className="field"><label htmlFor="f-status">Durum</label><select id="f-status" name="status" className="select" defaultValue={product.status}><option value="draft">Taslak</option><option value="published">Yayında</option><option value="archived">Arşiv</option></select></div>
              <div className="field"><label htmlFor="f-ready">Üretilebilirlik</label><select id="f-ready" name="readiness" className="select" defaultValue={product.readiness}><option value="concept">Konsept</option><option value="prototype">Prototip</option><option value="approved">Onaylı (satışa açık)</option></select></div>
            </div>
            <div className="form-row form-row--2">
              <div className="field"><label htmlFor="f-ful">Üretim tipi</label><select id="f-ful" name="fulfillment" className="select" defaultValue={product.fulfillment}><option value="made_to_order">Sipariş üzerine</option><option value="in_stock">Stoklu</option></select></div>
              <T name="stock" label="Stok adedi" type="number" value={product.stock} min={0} />
            </div>
            <div className="form-row form-row--2">
              <T name="base_price" label="Satış fiyatı (TL, KDV dahil)" value={kurusToInput(product.base_price)} required />
              <T name="tax_rate" label="KDV oranı (%)" value={product.tax_rate} />
            </div>
            <div className="form-row form-row--2">
              <T name="lead_time_min_days" label="Üretim süresi en az (iş günü)" type="number" value={product.lead_time_min_days} />
              <T name="lead_time_max_days" label="Üretim süresi en çok (iş günü)" type="number" value={product.lead_time_max_days} />
            </div>
            <label className="check"><input type="checkbox" name="featured" defaultChecked={product.featured} /><span>Seçili objelerde göster</span></label>
            <label className="check"><input type="checkbox" name="is_demo" defaultChecked={product.is_demo} /><span>Demo veri olarak işaretle</span></label>
          </section>
          <section className="panel">
            <h2>Maliyetler (özel — müşteriye görünmez)</h2>
            <div className="form-row form-row--2">
              <T name="production_cost" label="Üretim (TL)" value={kurusToInput(cost?.production_cost ?? 0)} />
              <T name="packaging_cost" label="Ambalaj (TL)" value={kurusToInput(cost?.packaging_cost ?? 0)} />
              <T name="shipping_cost" label="Kargo (TL)" value={kurusToInput(cost?.shipping_cost ?? 0)} />
              <T name="commission_rate" label="Ödeme komisyonu (%)" value={cost?.commission_rate ?? 0} />
              <T name="ad_cost_per_unit" label="Reklam / birim (TL)" value={kurusToInput(cost?.ad_cost_per_unit ?? 0)} />
              <T name="other_cost" label="Diğer değişken (TL)" value={kurusToInput(cost?.other_cost ?? 0)} />
            </div>
            <label className="check"><input type="checkbox" name="is_estimate" defaultChecked={cost?.is_estimate ?? true} /><span>Varsayımsal değerler (gerçek teklif değil)</span></label>
            {!isNew && <p className="small">Birim katkı kârı: <strong>{formatPrice(ue.contribution)}</strong> · marj %{ue.marginPct} {ue.isEstimate && <span className="pill pill--warn">varsayım</span>}</p>}
          </section>
          <button type="submit" className="btn">{isNew ? "Ürünü oluştur" : "Kaydet"}</button>
        </div>
      </form>

      {!isNew && (
        <div className="panel-grid panel-grid--2" style={{ marginTop: 20 }}>
          <section className="panel">
            <h2>Renk varyantları</h2>
            {variants.map((v) => (
              <form key={v.id} action={variantSave} className="admin-form" style={{ borderBottom: "1px solid var(--c-line)", paddingBottom: 12 }}>
                <input type="hidden" name="id" value={v.id} /><input type="hidden" name="product_id" value={product.id} />
                <div className="form-row form-row--4">
                  <T name="sku" label="SKU" value={v.sku} /><T name="color_name" label="Renk" value={v.color_name} />
                  <T name="color_hex" label="Renk kodu" value={v.color_hex} /><T name="price" label="Fiyat (boş = ürün)" value={v.price === null ? "" : kurusToInput(v.price)} />
                </div>
                <div className="form-row form-row--4">
                  <T name="lead_time_max_days" label="Süre (boş = ürün)" value={v.lead_time_max_days ?? ""} /><T name="sort" label="Sıra" value={v.sort} />
                  <div className="field"><label htmlFor={`vs-${v.id}`}>Durum</label><select id={`vs-${v.id}`} name="status" className="select" defaultValue={v.status}><option value="published">Aktif</option><option value="archived">Arşiv</option></select></div>
                  <label className="check" style={{ alignSelf: "end" }}><input type="checkbox" name="is_default" defaultChecked={v.is_default} /><span>Varsayılan</span></label>
                </div>
                <button className="btn btn--secondary btn--small" type="submit" style={{ justifySelf: "start" }}>Varyantı kaydet</button>
              </form>
            ))}
            <form action={variantSave} className="admin-form">
              <input type="hidden" name="product_id" value={product.id} />
              <p className="small">Yeni varyant</p>
              <div className="form-row form-row--4"><T name="sku" label="SKU" placeholder={`${product.code}-XXX`} /><T name="color_name" label="Renk" /><T name="color_hex" label="Renk kodu" placeholder="#B4652E" /><T name="price" label="Fiyat (boş = ürün)" /></div>
              <button className="btn btn--secondary btn--small" type="submit" style={{ justifySelf: "start" }}>Varyant ekle</button>
            </form>
          </section>
          <div className="panel-grid">
            <section className="panel">
              <h2>Görseller</h2>
              <ul className="status-list">
                {images.map((img) => (
                  <li key={img.id}>
                    <span className="small">{img.kind} · {variants.find((v) => v.id === img.variant_id)?.color_name ?? "tüm renkler"}{img.is_concept && " · konsept"}<br /><span className="meta muted">{img.src}</span></span>
                    <form action={imageDelete}><input type="hidden" name="id" value={img.id} /><input type="hidden" name="product_id" value={product.id} /><button className="btn btn--ghost btn--small" type="submit">Kaldır</button></form>
                  </li>
                ))}
              </ul>
              <form action={imageSave} className="admin-form">
                <input type="hidden" name="product_id" value={product.id} />
                <T name="src" label="Kaynak (/images/... veya Storage URL)" placeholder="/images/products/rf-001/front.jpg" />
                <T name="alt" label="Alternatif metin" />
                <div className="form-row form-row--3b">
                  <div className="field"><label htmlFor="img-kind">Tür</label><select id="img-kind" name="kind" className="select">{["front", "side", "back", "detail", "in_situ", "scale", "production", "video"].map((k) => <option key={k}>{k}</option>)}</select></div>
                  <div className="field"><label htmlFor="img-var">Varyant</label><select id="img-var" name="variant_id" className="select"><option value="">Tüm renkler</option>{variants.map((v) => <option key={v.id} value={v.id}>{v.color_name}</option>)}</select></div>
                  <T name="sort" label="Sıra" type="number" value={images.length + 1} />
                </div>
                <label className="check"><input type="checkbox" name="is_concept" /><span>Konsept / yapay zekâ görseli (gerçek fotoğraf değil)</span></label>
                <button className="btn btn--secondary btn--small" type="submit" style={{ justifySelf: "start" }}>Görsel ekle</button>
              </form>
            </section>
            <section className="panel">
              <h2>Teknik üretim dosyaları (özel)</h2>
              <ul className="status-list">{files.map((f) => <li key={f.id}><a className="link small" href={`/api/admin/files/${f.id}`}>{f.filename}</a><span className="small muted">{f.kind} · {(f.size / 1024).toFixed(0)} KB</span></li>)}</ul>
              {files.length === 0 && <p className="small muted">Dosya yok.</p>}
              <form action={productionFileUpload} className="admin-form">
                <input type="hidden" name="product_id" value={product.id} />
                <div className="form-row form-row--2">
                  <div className="field"><label htmlFor="pf-kind">Tür</label><select id="pf-kind" name="kind" className="select"><option value="cut">Kesim dosyası</option><option value="drawing">Teknik çizim</option><option value="bending">Büküm</option><option value="assembly">Montaj</option><option value="other">Diğer</option></select></div>
                  <div className="field"><label htmlFor="pf-file">Dosya (SVG, DXF, PDF, PNG · 25 MB)</label><input id="pf-file" name="file" type="file" className="input" accept=".svg,.dxf,.pdf,.png" /></div>
                </div>
                <button className="btn btn--secondary btn--small" type="submit" style={{ justifySelf: "start" }}>Yükle</button>
              </form>
            </section>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
