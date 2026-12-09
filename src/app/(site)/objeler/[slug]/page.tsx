import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { getContent, getProductBySlug, getProductCards, getRelated } from "@/lib/catalog";
import { ProductView } from "@/components/product/ProductView";
import { ProductCard } from "@/components/product/ProductCard";
import { ScaleDiagram } from "@/components/product/ScaleDiagram";
import { Breadcrumb } from "@/components/layout/PageHead";
import { JsonLd, pageMeta, productSchema } from "@/lib/seo";
import { dims, leadTimeText, weight } from "@/lib/format";

export async function generateStaticParams() {
  return (await getProductCards()).map((c) => ({ slug: c.product.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const data = await getProductBySlug((await params).slug);
  if (!data) return {};
  const p = data.product;
  return pageMeta({
    title: p.seo_title ?? `${p.name} — ${p.subtitle}`,
    description: p.seo_description ?? p.story.slice(0, 155),
    path: `/objeler/${p.slug}`,
  });
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const data = await getProductBySlug((await params).slug);
  if (!data) notFound();
  const { product: p, variants, allImages, collection, category } = data;
  const [related, content] = await Promise.all([getRelated(p), getContent()]);
  const ship = content.commerce;

  // Müşteriye yalnızca gerekli alanlar gönderilir (maliyet alanları zaten bu modelde yok).
  const publicProduct = {
    id: p.id, slug: p.slug, code: p.code, name: p.name, subtitle: p.subtitle, base_price: p.base_price,
    readiness: p.readiness, fulfillment: p.fulfillment, stock: p.stock,
    lead_time_min_days: p.lead_time_min_days, lead_time_max_days: p.lead_time_max_days, is_demo: p.is_demo,
  };

  return (
    <>
      <div className="container" style={{ paddingTop: 24 }}>
        <Breadcrumb
          items={[
            { name: "Ana sayfa", path: "/" },
            { name: "Objeler", path: "/objeler" },
            ...(collection ? [{ name: collection.name, path: `/koleksiyonlar/${collection.slug}` }] : []),
            { name: p.name, path: `/objeler/${p.slug}` },
          ]}
        />
      </div>

      <ProductView product={publicProduct} variants={variants} images={allImages} collectionName={collection ? `${collection.name} ${collection.code}` : ""}>
        <section aria-labelledby="story-h" className="stack" style={{ ["--stack" as string]: "12px" }}>
          <h2 id="story-h" className="eyebrow">Tasarım hikâyesi</h2>
          <p className="serif-alt" style={{ fontSize: "1.375rem", lineHeight: 1.45 }}>{p.story}</p>
        </section>

        <dl className="spec">
          <dt>Ürün kodu</dt><dd className="meta">{p.code}</dd>
          {category && (<><dt>Obje türü</dt><dd>{category.name}</dd></>)}
          <dt>Malzeme</dt><dd>{p.material}</dd>
          <dt>Yüzey bitişi</dt><dd>{p.finish}</dd>
          <dt>Ölçüler (G × Y × D)</dt><dd>{dims(p.dimensions)}</dd>
          <dt>Ağırlık</dt><dd>{weight(p.weight_g)}</dd>
          <dt>Üretim yöntemi</dt><dd>{p.production_method}</dd>
          <dt>Üretim</dt>
          <dd>
            {p.fulfillment === "made_to_order" ? "Sipariş üzerine üretilir" : "Stoklu ürün"}
            {p.fulfillment === "made_to_order" && <> · {leadTimeText(p.lead_time_min_days, p.lead_time_max_days)}</>}
          </dd>
          <dt>Kargo</dt><dd>Üretimden sonra {ship.shipping_days_min}–{ship.shipping_days_max} iş günü</dd>
        </dl>

        {p.is_demo && (
          <p className="notice notice--amber small">
            Demo veri: ölçüler, fiyat, malzeme özellikleri ve üretim süresi gerçek prototip onayından sonra güncellenecektir. Görseller konsept çalışmasıdır.
          </p>
        )}

        <div className="accordion">
          <details>
            <summary>Ölçek ve ölçüler</summary>
            <div className="accordion__body">
              <figure className="scale-figure"><ScaleDiagram dims={p.dimensions} name={p.name} /></figure>
            </div>
          </details>
          <details>
            <summary>Bakım talimatları</summary>
            <div className="accordion__body">{p.care} <Link href="/bakim-rehberi" className="link">Bakım rehberi</Link></div>
          </details>
          <details>
            <summary>Kutu içeriği</summary>
            <div className="accordion__body">{p.box_contents}</div>
          </details>
          <details>
            <summary>Kullanım sınırlamaları</summary>
            <div className="accordion__body">{p.limitations}</div>
          </details>
          <details>
            <summary>Teslimat ve iade</summary>
            <div className="accordion__body">
              Siparişiniz üretim tamamlandıktan sonra kargoya verilir; takip bilgisi hesabınızda ve sipariş takibi sayfasında görünür.
              Standart ürünlerde teslimattan itibaren 14 gün cayma hakkınız vardır; sipariş üzerine üretilmesi bu hakkı ortadan kaldırmaz.{" "}
              <Link href="/teslimat-ve-iade" className="link">Teslimat ve iade koşulları</Link>
            </div>
          </details>
        </div>
      </ProductView>

      {related.length > 0 && (
        <section className="section container" aria-labelledby="related-h">
          <h2 id="related-h" className="display-s" style={{ marginBottom: 40 }}>Benzer objeler</h2>
          <div className="product-grid">
            {related.map((c) => <ProductCard key={c.product.id} card={c} />)}
          </div>
        </section>
      )}
      <JsonLd data={productSchema(p, variants, p.readiness === "approved")} />
    </>
  );
}
