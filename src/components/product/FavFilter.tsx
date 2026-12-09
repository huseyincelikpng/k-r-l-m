"use client";
import Link from "next/link";
import { Children, isValidElement } from "react";
import { useStore } from "@/components/cart/StoreProvider";

/** Sunucuda render edilmiş kartları istemcideki favori listesine göre süzer. */
export function FavFilter({ children }: { children: React.ReactNode }) {
  const { favorites, hydrated } = useStore();
  if (!hydrated) return <p className="muted" aria-busy="true">Yükleniyor…</p>;
  const items = Children.toArray(children).filter((c) => isValidElement(c) && favorites.includes(String(c.key).replace(/^\.\$/, "")));
  if (items.length === 0) {
    return (
      <div className="empty-state">
        <p className="display-s">Henüz favori objeniz yok.</p>
        <p className="muted small">Favoriler bu tarayıcıda saklanır.</p>
        <Link href="/objeler" className="arrow-link">Objeleri keşfet</Link>
      </div>
    );
  }
  return <div className="product-grid product-grid--4">{items}</div>;
}
