"use client";
import Link from "next/link";
import { useStore } from "./StoreProvider";
import { MediaImage } from "@/components/ui/Media";
import { formatPrice, leadTimeText } from "@/lib/format";

/** Çanta satırları ve toplamlar — çekmece ve /sepet sayfasında ortak kullanılır. */
export function CartLines({ compact = false, onNavigate }: { compact?: boolean; onNavigate?: () => void }) {
  const { lines, quote, setQty, remove } = useStore();
  return (
    <ul>
      {lines.map((l) => {
        const q = quote?.lines.find((x) => x.productId === l.productId && x.variantId === l.variantId);
        const err = quote?.errors.find((e) => e.productId === l.productId);
        const unit = q?.unitPrice ?? l.snapshot.unitPrice;
        return (
          <li key={`${l.productId}-${l.variantId}`} className="cart-line">
            <Link href={`/objeler/${l.snapshot.slug}`} onClick={onNavigate} className="media" aria-hidden="true" tabIndex={-1}>
              <MediaImage src={l.snapshot.image} alt="" slot={`cart-${compact ? "d" : "p"}-${l.productId}`} sizes="88px" />
            </Link>
            <div>
              <Link href={`/objeler/${l.snapshot.slug}`} onClick={onNavigate} className="cart-line__title">
                {l.snapshot.name}
              </Link>
              <p className="cart-line__meta">
                <span className="meta">{l.snapshot.code}</span> · {l.snapshot.color}
              </p>
              <p className="cart-line__meta">Birim fiyat {formatPrice(unit)}</p>
              {q && q.leadTimeMaxDays > 0 && (
                <p className="cart-line__meta">Tahmini üretim: en geç {q.leadTimeMaxDays} iş günü</p>
              )}
              {err && <p className="field__error" role="alert">{err.reason}</p>}
              <div className="cart-line__actions">
                <div className="qty qty--small" role="group" aria-label={`${l.snapshot.name} adet`}>
                  <button type="button" onClick={() => setQty(l.productId, l.variantId, l.qty - 1)} disabled={l.qty <= 1} aria-label="Azalt">−</button>
                  <output aria-live="polite">{l.qty}</output>
                  <button type="button" onClick={() => setQty(l.productId, l.variantId, l.qty + 1)} disabled={l.qty >= 20} aria-label="Artır">+</button>
                </div>
                <button type="button" className="btn btn--ghost btn--small" onClick={() => remove(l.productId, l.variantId)}>
                  Kaldır
                </button>
              </div>
            </div>
            <p className="small" style={{ whiteSpace: "nowrap" }}>{formatPrice(q?.lineTotal ?? unit * l.qty)}</p>
          </li>
        );
      })}
    </ul>
  );
}

export function CartTotals() {
  const { quote, quoteLoading } = useStore();
  if (!quote) return null;
  return (
    <div className="totals" aria-busy={quoteLoading}>
      <div><span>Ara toplam</span><span>{formatPrice(quote.subtotal)}</span></div>
      <div><span>Kargo</span><span>{quote.shippingFee === 0 ? "Ücretsiz" : formatPrice(quote.shippingFee)}</span></div>
      {quote.discount > 0 && <div><span>İndirim</span><span>−{formatPrice(quote.discount)}</span></div>}
      <div className="totals__grand"><span>Genel toplam <span className="muted small">(KDV dahil)</span></span><span>{formatPrice(quote.total)}</span></div>
      {quote.leadTimeMaxDays > 0 && (
        <p className="muted small">Tahmini üretim süresi: en geç {leadTimeText(quote.leadTimeMaxDays, quote.leadTimeMaxDays)}, ardından kargo.</p>
      )}
    </div>
  );
}
