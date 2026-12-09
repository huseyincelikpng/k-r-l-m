"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";

/**
 * İstemci durumu: alışveriş çantası, favoriler, çekmece ve bildirimler.
 * Çanta yalnızca ürün kimliği / varyant / adet tutar; fiyatlar her zaman sunucudan
 * (/api/cart/quote) doğrulanmış olarak gösterilir. Gösterim için kısa bir anlık görüntü saklanır.
 */
export interface CartLine {
  productId: string;
  variantId: string | null;
  qty: number;
  snapshot: { name: string; code: string; color: string; slug: string; image: string; unitPrice: number };
}

export interface Quote {
  lines: {
    productId: string;
    variantId: string | null;
    qty: number;
    unitPrice: number;
    lineTotal: number;
    leadTimeMaxDays: number;
  }[];
  errors: { productId: string; reason: string }[];
  subtotal: number;
  shippingFee: number;
  discount: number;
  total: number;
  leadTimeMaxDays: number;
}

interface StoreCtx {
  lines: CartLine[];
  note: string;
  setNote: (n: string) => void;
  count: number;
  add: (line: CartLine) => void;
  setQty: (productId: string, variantId: string | null, qty: number) => void;
  remove: (productId: string, variantId: string | null) => void;
  clear: () => void;
  quote: Quote | null;
  quoteLoading: boolean;
  refreshQuote: () => void;
  drawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  favorites: string[];
  toggleFavorite: (productId: string) => void;
  isFavorite: (productId: string) => boolean;
  toast: (msg: string) => void;
  hydrated: boolean;
}

const Ctx = createContext<StoreCtx | null>(null);
const CART_KEY = "kirilim.cart.v1";
const FAV_KEY = "kirilim.favorites.v1";
const NOTE_KEY = "kirilim.cart.note.v1";

const same = (a: { productId: string; variantId: string | null }, productId: string, variantId: string | null) =>
  a.productId === productId && a.variantId === variantId;

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [note, setNote] = useState("");
  const [favorites, setFavorites] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [quote, setQuote] = useState<Quote | null>(null);
  const [quoteLoading, setQuoteLoading] = useState(false);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const quoteSeq = useRef(0);

  useEffect(() => {
    try {
      setLines(JSON.parse(localStorage.getItem(CART_KEY) || "[]"));
      setFavorites(JSON.parse(localStorage.getItem(FAV_KEY) || "[]"));
      setNote(localStorage.getItem(NOTE_KEY) || "");
    } catch {
      /* bozuk depolama — boş başla */
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) localStorage.setItem(CART_KEY, JSON.stringify(lines));
  }, [lines, hydrated]);
  useEffect(() => {
    if (hydrated) localStorage.setItem(FAV_KEY, JSON.stringify(favorites));
  }, [favorites, hydrated]);
  useEffect(() => {
    if (hydrated) localStorage.setItem(NOTE_KEY, note.slice(0, 500));
  }, [note, hydrated]);

  const refreshQuote = useCallback(async () => {
    const seq = ++quoteSeq.current;
    if (lines.length === 0) {
      setQuote(null);
      return;
    }
    setQuoteLoading(true);
    try {
      const res = await fetch("/api/cart/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lines: lines.map(({ productId, variantId, qty }) => ({ productId, variantId, qty })) }),
      });
      if (res.ok && seq === quoteSeq.current) setQuote(await res.json());
    } catch {
      /* ağ hatası — mevcut teklif korunur */
    } finally {
      if (seq === quoteSeq.current) setQuoteLoading(false);
    }
  }, [lines]);

  useEffect(() => {
    if (hydrated) refreshQuote();
  }, [hydrated, refreshQuote]);

  const toast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMsg(null), 3200);
  }, []);

  const value = useMemo<StoreCtx>(
    () => ({
      lines,
      note,
      setNote,
      count: lines.reduce((s, l) => s + l.qty, 0),
      add: (line) =>
        setLines((prev) => {
          const existing = prev.find((l) => same(l, line.productId, line.variantId));
          if (existing) return prev.map((l) => (l === existing ? { ...l, qty: Math.min(20, l.qty + line.qty) } : l));
          return [...prev, line];
        }),
      setQty: (productId, variantId, qty) =>
        setLines((prev) => prev.map((l) => (same(l, productId, variantId) ? { ...l, qty: Math.max(1, Math.min(20, qty)) } : l))),
      remove: (productId, variantId) => setLines((prev) => prev.filter((l) => !same(l, productId, variantId))),
      clear: () => {
        setLines([]);
        setNote("");
      },
      quote,
      quoteLoading,
      refreshQuote,
      drawerOpen,
      openDrawer: () => setDrawerOpen(true),
      closeDrawer: () => setDrawerOpen(false),
      favorites,
      toggleFavorite: (id) => setFavorites((prev) => (prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id])),
      isFavorite: (id) => favorites.includes(id),
      toast,
      hydrated,
    }),
    [lines, note, quote, quoteLoading, refreshQuote, drawerOpen, favorites, toast, hydrated],
  );

  return (
    <Ctx.Provider value={value}>
      {children}
      <div aria-live="polite" role="status" className="sr-only">{toastMsg}</div>
      {toastMsg && <div className="toast" aria-hidden="true">{toastMsg}</div>}
    </Ctx.Provider>
  );
}

export function useStore() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useStore must be used within StoreProvider");
  return ctx;
}
