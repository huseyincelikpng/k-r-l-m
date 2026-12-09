import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { CookieBar } from "@/components/layout/CookieBar";
import { StoreProvider } from "@/components/cart/StoreProvider";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { RevealObserver } from "@/components/ui/Reveal";
import { getCollections, getContent } from "@/lib/catalog";
import { getDict } from "@/lib/i18n/server";
import { env } from "@/config/env";
import { JsonLd, organizationSchema } from "@/lib/seo";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [content, collections, { t, locale }] = await Promise.all([getContent(), getCollections(), getDict()]);
  return (
    <StoreProvider>
      <a href="#main" className="skip-link">{t.nav.skip}</a>
      {env.demoMode && (
        <p className="demo-strip">
          GELİŞTİRME SÜRÜMÜ — ürünler, fiyatlar ve görseller demo veridir. Gerçek satış yapılmamaktadır.
        </p>
      )}
      {content.announcement && <p className="announcement">{content.announcement}</p>}
      <Header content={content} t={t} locale={locale} />
      <main id="main" className="page-enter" tabIndex={-1}>
        {children}
      </main>
      <Footer content={content} collections={collections} t={t} locale={locale} />
      <CartDrawer />
      <CookieBar />
      <RevealObserver />
      <JsonLd data={organizationSchema(content)} />
    </StoreProvider>
  );
}
