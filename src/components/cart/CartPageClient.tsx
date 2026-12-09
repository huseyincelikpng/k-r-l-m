"use client";
import Link from "next/link";
import { useStore } from "./StoreProvider";
import { CartLines, CartTotals } from "./CartLines";

export function CartPageClient() {
  const { lines, note, setNote, quote, hydrated } = useStore();
  if (!hydrated) return <p className="muted" aria-busy="true">Yükleniyor…</p>;
  if (lines.length === 0) {
    return (
      <div className="empty-state">
        <p className="display-s">Çantanız boş.</p>
        <Link href="/objeler" className="btn">Objeleri keşfet</Link>
      </div>
    );
  }
  const hasErrors = (quote?.errors.length ?? 0) > 0;
  return (
    <div className="checkout">
      <div>
        <CartLines />
        <div className="field" style={{ marginTop: 32 }}>
          <label htmlFor="cart-note">Sipariş notu (isteğe bağlı)</label>
          <textarea id="cart-note" className="textarea" value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} placeholder="Teslimat veya hediye paketi hakkında not" />
        </div>
      </div>
      <aside className="summary-card" aria-label="Sipariş özeti">
        <h2 className="eyebrow" style={{ color: "var(--fg)" }}>Sipariş özeti</h2>
        <CartTotals />
        {hasErrors && <p className="notice notice--danger small">Çantanızdaki bazı ürünler şu anda sipariş edilemiyor. Lütfen kaldırın.</p>}
        <Link href="/odeme" className="btn btn--block" aria-disabled={hasErrors} style={hasErrors ? { pointerEvents: "none" } : undefined}>Ödemeye geç</Link>
        <p className="small muted">Üye olmadan sipariş verebilirsiniz. Kart bilgileriniz sitemizde saklanmaz.</p>
      </aside>
    </div>
  );
}
