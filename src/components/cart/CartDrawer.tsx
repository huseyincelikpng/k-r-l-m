"use client";
import Link from "next/link";
import { useRef } from "react";
import { useStore } from "./StoreProvider";
import { CartLines, CartTotals } from "./CartLines";
import { useFocusTrap } from "@/components/ui/useFocusTrap";
import { CloseIcon } from "@/components/ui/Icons";

export function CartDrawer() {
  const { drawerOpen, closeDrawer, lines, quote } = useStore();
  const panel = useRef<HTMLDivElement>(null);
  useFocusTrap(panel, drawerOpen, closeDrawer);
  const hasErrors = (quote?.errors.length ?? 0) > 0;

  return (
    <div className="drawer" data-open={drawerOpen} aria-hidden={!drawerOpen}>
      <div className="drawer__backdrop" onClick={closeDrawer} />
      <div ref={panel} className="drawer__panel" role="dialog" aria-modal="true" aria-labelledby="cart-drawer-title" tabIndex={-1}>
        <div className="drawer__head">
          <h2 id="cart-drawer-title" className="eyebrow" style={{ color: "var(--fg)" }}>
            Alışveriş çantası {lines.length > 0 && `(${lines.reduce((s, l) => s + l.qty, 0)})`}
          </h2>
          <button type="button" className="icon-btn" onClick={closeDrawer} aria-label="Çantayı kapat">
            <CloseIcon />
          </button>
        </div>
        <div className="drawer__body">
          {lines.length === 0 ? (
            <div className="empty-state" style={{ paddingBlock: "48px" }}>
              <p className="display-s">Çantanız boş.</p>
              <Link href="/objeler" className="arrow-link" onClick={closeDrawer}>Objeleri keşfet</Link>
            </div>
          ) : (
            <CartLines compact onNavigate={closeDrawer} />
          )}
        </div>
        {lines.length > 0 && (
          <div className="drawer__foot stack" style={{ ["--stack" as string]: "16px" }}>
            <CartTotals />
            <Link
              href="/odeme"
              className="btn btn--block"
              onClick={closeDrawer}
              aria-disabled={hasErrors}
              style={hasErrors ? { pointerEvents: "none" } : undefined}
            >
              Ödemeye geç
            </Link>
            <Link href="/sepet" className="btn btn--secondary btn--block" onClick={closeDrawer}>
              Çantayı görüntüle
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
