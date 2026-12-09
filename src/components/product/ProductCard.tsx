import Link from "next/link";
import type { ProductCardData } from "@/lib/catalog";
import { MediaImage } from "@/components/ui/Media";
import { FavButton } from "./FavButton";
import { formatPrice } from "@/lib/format";

export function ReadinessTag({ readiness, fulfillment }: { readiness: string; fulfillment: string }) {
  if (readiness === "concept") return <span className="status-tag status-tag--cobalt">Konsept</span>;
  if (readiness === "prototype") return <span className="status-tag status-tag--cobalt">Prototip aşamasında</span>;
  if (fulfillment === "made_to_order") return <span className="status-tag">Sipariş üzerine</span>;
  return <span className="status-tag">Stokta</span>;
}

export function ProductCard({ card, priority = false, sizes }: { card: ProductCardData; priority?: boolean; sizes?: string }) {
  const { product: p, collection, variants, images } = card;
  const first = images.find((i) => i.kind === "front") ?? images[0];
  const second = images.find((i) => i.kind === "in_situ") ?? images.find((i) => i !== first);
  const colors = variants.map((v) => v.color_name).join(" / ");
  return (
    <article className="product-card reveal">
      <Link href={`/objeler/${p.slug}`} className="product-card__link" aria-label={`${p.name}, ${p.subtitle}`}>
        <div className="product-card__media">
          {first && (
            <div>
              <MediaImage src={first.src} alt={first.alt} kind={first.kind} priority={priority} sizes={sizes} slot={`card-${p.id}-1`} />
            </div>
          )}
          {second && (
            <div className="product-card__alt" aria-hidden="true">
              <MediaImage src={second.src} alt="" kind={second.kind} sizes={sizes} slot={`card-${p.id}-2`} />
            </div>
          )}
          {first?.is_concept && <span className="concept-tag">Konsept görsel</span>}
        </div>
      </Link>
      <div className="product-card__fav"><FavButton productId={p.id} name={p.name} /></div>
      <div className="product-card__body">
        <h3 className="product-card__name"><Link href={`/objeler/${p.slug}`}>{p.name}</Link></h3>
        <p className="product-card__price">
          {p.readiness === "approved" ? (
            <>{card.hasMultiplePrices && <span className="muted">başlangıç </span>}{formatPrice(card.priceFrom)}</>
          ) : (
            <span className="muted">Yakında</span>
          )}
        </p>
        <p className="product-card__meta">
          <span className="product-card__code">{p.code}</span>
          {collection && <span>{collection.name}</span>}
          <span>{colors || p.material}</span>
        </p>
        <p className="product-card__meta"><ReadinessTag readiness={p.readiness} fulfillment={p.fulfillment} /></p>
      </div>
    </article>
  );
}
