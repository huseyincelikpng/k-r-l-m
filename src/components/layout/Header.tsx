import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { HeaderActions, MobileMenu } from "./HeaderActions";
import { NavLinks } from "./NavLinks";
import type { SiteContent } from "@/lib/content";
import type { Dict, Locale } from "@/lib/i18n/dictionaries";
import { brand } from "@/config/brand";

export function Header({ content, t, locale }: { content: SiteContent; t: Dict; locale: Locale }) {
  return (
    <header className="site-header">
      <div className="container site-header__inner">
        <div style={{ display: "flex", alignItems: "center" }}>
          <MobileMenu nav={content.header_nav} t={t} locale={locale} />
          <NavLinks items={content.header_nav} />
        </div>
        <Link href="/" className="site-header__logo" aria-label={`${brand.fullName} — ana sayfa`}>
          <Logo variant="word" />
        </Link>
        <HeaderActions t={t} locale={locale} />
      </div>
    </header>
  );
}
