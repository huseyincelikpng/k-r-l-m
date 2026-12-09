"use client";
import { useMemo, useState } from "react";
import { useStore } from "@/components/cart/StoreProvider";
import { MediaImage } from "@/components/ui/Media";
import { ArrowLeft, ArrowRight } from "@/components/ui/Icons";
import { FavButton } from "./FavButton";
import { InterestForm } from "@/components/forms/InterestForm";
import { formatPrice, leadTimeText } from "@/lib/format";
import type { Product, ProductImage, ProductVariant } from "@/lib/types";

const KIND_LABEL: Record<string, string> = {
  front: "Ön",
  side: "Yan",
  back: "Arka",
  detail: "Detay",
  in_situ: "Mekânda",
  scale: "Ölçek",
  production: "Üretim",
  video: "Video",
};

type PublicProduct = Pick<
  Product,
  "id" | "slug" | "code" | "name" | "subtitle" | "base_price" | "readiness" | "fulfillment" | "stock" | "lead_time_min_days" | "lead_time_max_days" | "is_demo"
>;

export function ProductView({
  product,
  variants,
  images,
  collectionName,
  children,
}: {
  product: PublicProduct;
  variants: ProductVariant[];
  images: ProductImage[];
  collectionName: string;
  children: React.ReactNode;
}) {
  const { add, openDrawer, toast } = useStore();
  const [variantId, setVariantId] = useState<string | null>((variants.find((v) => v.is_default) ?? variants[0])?.id ?? null);
  const [index, setIndex] = useState(0);
  const [qty, setQty] = useState(1);
  const [adding, setAdding] = useState(false);

  const variant = variants.find((v) => v.id === variantId) ?? null;
  const gallery = useMemo(() => {
    const own = images.filter((i) => i.variant_id === variantId);
    return (own.length ? own : images.filter((i) => i.variant_id === null)).sort((a, b) => a.sort - b.sort);
  }, [images, variantId]);
  const current = gallery[Math.min(index, gallery.length - 1)];
  const price = variant?.price ?? product.base_price;
  const leadMax = variant?.lead_time_max_days ?? product.lead_time_max_days;
  const purchasable = product.readiness === "approved";
  const outOfStock = product.fulfillment === "in_stock" && product.stock < 1;

  const go = (d: number) => setIndex((i) => (i + d + gallery.length) % gallery.length);

  const onAdd = () => {
    setAdding(true);
    add({
      productId: product.id,
      variantId,
      qty,
      snapshot: {
        name: product.name,
        code: variant?.sku ?? product.code,
        color: variant?.color_name ?? "",
        slug: product.slug,
        image: gallery[0]?.src ?? "",
        unitPrice: price,
      },
    });
    setTimeout(() => {
      setAdding(false);
      toast(`${product.name} çantaya eklendi`);
      openDrawer();
    }, 250);
  };

  return (
    <div className="pdp container">
      {/* Galeri */}
      <section className="gallery" aria-label={`${product.name} görselleri`}>
        <div className="gallery__main">
          <div className="media gallery__stage" aria-live="polite">
            {current && (
              <MediaImage
                key={current.id}
                src={current.src}
                alt={current.alt}
                kind={current.kind}
                priority
                sizes="(min-width: 900px) 60vw, 100vw"
                slot={`pdp-${current.id}`}
                showConceptTag={current.is_concept}
              />
            )}
          </div>
          {gallery.length > 1 && (
            <div className="gallery__nav">
              <button type="button" onClick={() => go(-1)} aria-label="Önceki görsel"><ArrowLeft /></button>
              <button type="button" onClick={() => go(1)} aria-label="Sonraki görsel"><ArrowRight /></button>
            </div>
          )}
        </div>
        {gallery.length > 1 && (
          <div className="gallery__thumbs" role="list">
            {gallery.map((img, i) => (
              <button
                key={img.id}
                type="button"
                role="listitem"
                className="gallery__thumb"
                aria-current={i === index}
                aria-label={`Görsel ${i + 1}: ${KIND_LABEL[img.kind] ?? img.kind}`}
                onClick={() => setIndex(i)}
              >
                <MediaImage src={img.src} alt="" kind={img.kind} sizes="120px" slot={`thumb-${img.id}`} />
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Bilgi */}
      <div className="pdp__info">
        <header className="stack" style={{ ["--stack" as string]: "14px" }}>
          <p className="eyebrow">
            {collectionName} · <span>{variant?.sku ?? product.code}</span>
            {product.is_demo && <> · Demo veri</>}
          </p>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", gap: 16 }}>
            <h1 className="pdp__title">{product.name}</h1>
            <FavButton productId={product.id} name={product.name} />
          </div>
          <p className="lede">{product.subtitle}</p>
          {purchasable ? (
            <p className="pdp__price" aria-live="polite">
              {formatPrice(price)} <span className="muted small">Vergiler dahil</span>
            </p>
          ) : (
            <p className="pdp__price muted">Fiyat prototip onayından sonra açıklanacak</p>
          )}
        </header>

        {variants.length > 0 && (
          <fieldset className="fieldset">
            <legend className="field__label" style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-micro)", marginBottom: 0 }}>
              Renk — {variant?.color_name}
            </legend>
            <div className="swatches" role="radiogroup" aria-label="Renk">
              {variants.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  role="radio"
                  aria-checked={v.id === variantId}
                  className="swatch"
                  onClick={() => {
                    setVariantId(v.id);
                    setIndex(0);
                  }}
                >
                  <span className="swatch__chip" style={{ background: v.color_hex }} aria-hidden="true" />
                  {v.color_name}
                  {v.price !== null && v.price !== product.base_price && purchasable && (
                    <span className="muted"> · {formatPrice(v.price)}</span>
                  )}
                </button>
              ))}
            </div>
          </fieldset>
        )}

        {purchasable ? (
          <div className="stack" style={{ ["--stack" as string]: "12px" }}>
            <div className="buy-row">
              <div className="qty" role="group" aria-label="Adet">
                <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} disabled={qty <= 1} aria-label="Azalt">−</button>
                <output aria-live="polite">{qty}</output>
                <button type="button" onClick={() => setQty((q) => Math.min(20, q + 1))} disabled={qty >= 20} aria-label="Artır">+</button>
              </div>
              <button type="button" className="btn" onClick={onAdd} disabled={outOfStock} data-loading={adding}>
                {outOfStock ? "Stokta yok" : "Alışveriş çantasına ekle"}
              </button>
            </div>
            <p className="small muted">
              {product.fulfillment === "made_to_order" ? (
                <>Sipariş üzerine üretilir · Tahmini üretim süresi {leadTimeText(product.lead_time_min_days, leadMax)}, ardından kargo.</>
              ) : (
                <>Stokta · 1–3 iş günü içinde kargoya verilir.</>
              )}
            </p>
          </div>
        ) : (
          <div className="stack" style={{ ["--stack" as string]: "16px" }}>
            <p className="notice notice--cobalt">
              {product.readiness === "concept"
                ? "Bu obje konsept aşamasındadır. Üretilebilirliği prototip ile doğrulanmadan satışa açılmayacaktır."
                : "Bu objenin prototipi hazırlanıyor. Prototip onayından sonra satışa açılacaktır."}{" "}
              Satışa açıldığında haber almak için bilgilerinizi bırakabilirsiniz.
            </p>
            <InterestForm productCode={product.code} productName={product.name} />
          </div>
        )}

        {children}
      </div>
    </div>
  );
}
