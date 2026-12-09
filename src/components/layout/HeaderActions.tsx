"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { useStore } from "@/components/cart/StoreProvider";
import { BagIcon, CloseIcon, HeartIcon, MenuIcon, SearchIcon, UserIcon } from "@/components/ui/Icons";
import { useFocusTrap } from "@/components/ui/useFocusTrap";
import type { Dict, Locale } from "@/lib/i18n/dictionaries";
import type { NavLink } from "@/lib/content";

export function LangSwitch({ locale, className = "" }: { locale: Locale; className?: string }) {
  const router = useRouter();
  const set = (l: Locale) => {
    document.cookie = `kirilim_locale=${l}; path=/; max-age=31536000; samesite=lax`;
    router.refresh();
  };
  return (
    <div className={`lang-switch ${className}`} role="group" aria-label="Dil / Language">
      <button type="button" aria-pressed={locale === "tr"} onClick={() => set("tr")} lang="tr">TR</button>
      <span aria-hidden="true">/</span>
      <button type="button" aria-pressed={locale === "en"} onClick={() => set("en")} lang="en">EN</button>
    </div>
  );
}

export function HeaderActions({ t, locale }: { t: Dict; locale: Locale }) {
  const { count, openDrawer, favorites, hydrated } = useStore();
  return (
    <div className="site-actions">
      <Link href="/arama" className="icon-btn" aria-label={t.nav.search}><SearchIcon /></Link>
      <LangSwitch locale={locale} />
      <Link href="/hesap" className="icon-btn hide-mobile" aria-label={t.nav.account}><UserIcon /></Link>
      <Link href="/favoriler" className="icon-btn hide-mobile" aria-label={`${t.nav.favorites}${hydrated && favorites.length ? ` (${favorites.length})` : ""}`}>
        <HeartIcon />
        {hydrated && favorites.length > 0 && <span className="bag-count" aria-hidden="true">{favorites.length}</span>}
      </Link>
      <button type="button" className="icon-btn" onClick={openDrawer} aria-label={`${t.nav.bag}${hydrated ? `, ${count} ürün` : ""}`} aria-haspopup="dialog">
        <BagIcon />
        {hydrated && count > 0 && <span className="bag-count" aria-hidden="true">{count}</span>}
      </button>
    </div>
  );
}

export function MobileMenu({ nav, t, locale }: { nav: NavLink[]; t: Dict; locale: Locale }) {
  const [open, setOpen] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const close = () => setOpen(false);
  useFocusTrap(panel, open, close);
  return (
    <>
      <button type="button" className="icon-btn menu-btn" onClick={() => setOpen(true)} aria-label={t.nav.menu} aria-expanded={open} aria-controls="mobile-menu">
        <MenuIcon />
      </button>
      <div className="drawer drawer--left" data-open={open} aria-hidden={!open} id="mobile-menu">
        <div className="drawer__backdrop" onClick={close} />
        <div ref={panel} className="drawer__panel" role="dialog" aria-modal="true" aria-label={t.nav.menu}>
          <div className="drawer__head">
            <span className="eyebrow">{t.nav.menu}</span>
            <button type="button" className="icon-btn" onClick={close} aria-label={t.nav.close}><CloseIcon /></button>
          </div>
          <nav className="drawer__body" aria-label="Mobil">
            <ul className="mobile-nav">
              {nav.map((n) => (
                <li key={n.href}><Link href={n.href} onClick={close}>{n.label}</Link></li>
              ))}
              <li><Link href="/journal" onClick={close}>{t.nav.journal}</Link></li>
              <li><Link href="/profesyoneller" onClick={close}>{t.nav.professionals}</Link></li>
            </ul>
            <ul className="mobile-nav__secondary">
              <li><Link href="/malzeme-ve-uretim" onClick={close}>{t.nav.materials}</Link></li>
              <li><Link href="/ozel-tasarim" onClick={close}>{t.nav.custom}</Link></li>
              <li><Link href="/favoriler" onClick={close}>{t.nav.favorites}</Link></li>
              <li><Link href="/hesap" onClick={close}>{t.nav.account}</Link></li>
              <li><Link href="/iletisim" onClick={close}>{t.nav.contact}</Link></li>
            </ul>
            <div style={{ marginTop: 32 }}>
              <LangSwitch locale={locale} className="lang-switch--always" />
            </div>
          </nav>
        </div>
      </div>
    </>
  );
}
