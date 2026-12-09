import Link from "next/link";
import { brand } from "@/config/brand";
import type { SiteContent } from "@/lib/content";
import type { Collection } from "@/lib/types";
import type { Dict, Locale } from "@/lib/i18n/dictionaries";
import { LangSwitch } from "./HeaderActions";
import { Symbol } from "@/components/brand/Logo";

export function Footer({ content, collections, t, locale }: { content: SiteContent; collections: Collection[]; t: Dict; locale: Locale }) {
  const year = new Date().getFullYear();
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <Symbol size={36} />
            <p className="serif-alt" style={{ fontSize: "1.5rem", lineHeight: 1.3, maxWidth: "18em" }}>
              {brand.slogan.en}
              <br />
              <span className="italic" style={{ color: "var(--c-mineral)" }}>{brand.slogan.tr}</span>
            </p>
            <p className="small" style={{ color: "var(--c-mineral)" }}>{brand.location}</p>
          </div>
          <div className="footer-col">
            <h2>{t.footer.collections}</h2>
            <ul>
              {collections.map((c) => (
                <li key={c.id}><Link href={`/koleksiyonlar/${c.slug}`}>{c.name} — {c.code}</Link></li>
              ))}
              <li><Link href="/objeler">Tüm objeler</Link></li>
              <li><Link href="/koleksiyonlar">Koleksiyonlar</Link></li>
            </ul>
          </div>
          <div className="footer-col">
            <h2>{t.footer.studio}</h2>
            <ul>
              <li><Link href="/studyo">Stüdyo hakkında</Link></li>
              <li><Link href="/malzeme-ve-uretim">Malzeme ve üretim</Link></li>
              <li><Link href="/journal">Journal</Link></li>
              <li><Link href="/profesyoneller">Mimarlar ve profesyoneller</Link></li>
              <li><Link href="/ozel-tasarim">Özel tasarım talepleri</Link></li>
            </ul>
          </div>
          <div className="footer-col">
            <h2>{t.footer.service}</h2>
            <ul>
              <li><Link href="/siparis-takibi">Sipariş takibi</Link></li>
              <li><Link href="/sss">Sıkça sorulan sorular</Link></li>
              <li><Link href="/bakim-rehberi">Bakım ve kullanım</Link></li>
              <li><Link href="/teslimat-ve-iade">Teslimat ve iade</Link></li>
              <li><Link href="/iletisim">İletişim</Link></li>
              {content.social.instagram && (
                <li><a href={content.social.instagram} target="_blank" rel="noopener noreferrer">Instagram</a></li>
              )}
            </ul>
          </div>
          <div className="footer-col">
            <h2>{t.footer.legal}</h2>
            <ul>
              <li><Link href="/yasal/mesafeli-satis-sozlesmesi">Mesafeli satış sözleşmesi</Link></li>
              <li><Link href="/yasal/on-bilgilendirme-formu">Ön bilgilendirme formu</Link></li>
              <li><Link href="/yasal/kvkk-aydinlatma-metni">KVKK aydınlatma metni</Link></li>
              <li><Link href="/yasal/gizlilik-politikasi">Gizlilik politikası</Link></li>
              <li><Link href="/yasal/cerez-politikasi">Çerez politikası</Link></li>
              <li><Link href="/yasal/cayma-hakki-formu">Cayma hakkı formu</Link></li>
              <li><Link href="/yasal/satici-bilgileri">Satıcı bilgileri</Link></li>
            </ul>
          </div>
        </div>
        <p className="footer-wordmark" aria-hidden="true">{brand.name}</p>
        <div className="footer-bottom">
          <span>© {year} {brand.fullName}</span>
          <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
            {t.footer.language}: <LangSwitch locale={locale} className="lang-switch--always" />
          </span>
        </div>
      </div>
    </footer>
  );
}
