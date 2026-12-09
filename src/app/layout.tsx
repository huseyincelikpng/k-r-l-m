import type { Metadata, Viewport } from "next";
import { Bodoni_Moda, Cormorant_Garamond, IBM_Plex_Mono, Manrope } from "next/font/google";
import { getLocale } from "@/lib/i18n/server";
import { getContent } from "@/lib/catalog";
import { env } from "@/config/env";
import { brand } from "@/config/brand";
import "@/styles/tokens.css";
import "@/styles/base.css";
import "@/styles/components.css";
import "@/styles/sections.css";

/*
 * Fontlar next/font ile derleme sırasında indirilir ve sitenin kendi alan adından sunulur
 * (çalışma zamanında Google'a istek yapılmaz). Türkçe karakterler (ğ, ü, ş, ı, İ, ö, ç)
 * "latin-ext" alt kümesindedir; dört aile de bu alt kümeyi destekler.
 */
const bodoni = Bodoni_Moda({ subsets: ["latin", "latin-ext"], variable: "--ff-bodoni", display: "swap", style: ["normal", "italic"] });
const cormorant = Cormorant_Garamond({ subsets: ["latin", "latin-ext"], weight: ["400", "500"], style: ["normal", "italic"], variable: "--ff-cormorant", display: "swap" });
const manrope = Manrope({ subsets: ["latin", "latin-ext"], variable: "--ff-manrope", display: "swap" });
const plexMono = IBM_Plex_Mono({ subsets: ["latin", "latin-ext"], weight: ["400", "500"], variable: "--ff-plex-mono", display: "swap" });

export async function generateMetadata(): Promise<Metadata> {
  const content = await getContent();
  return {
    metadataBase: new URL(env.siteUrl),
    title: { default: content.seo.default_title, template: `%s — ${brand.fullName}` },
    description: content.seo.default_description,
    applicationName: brand.fullName,
    alternates: { canonical: "/", languages: { "tr-TR": "/", "x-default": "/" } },
    openGraph: {
      type: "website",
      siteName: brand.fullName,
      locale: "tr_TR",
      alternateLocale: ["en_GB"],
      title: content.seo.default_title,
      description: content.seo.default_description,
    },
    twitter: { card: "summary_large_image", title: content.seo.default_title, description: content.seo.default_description },
    robots: env.demoMode ? { index: false, follow: false } : { index: true, follow: true },
  };
}

export const viewport: Viewport = { themeColor: brand.colors.ivory, width: "device-width", initialScale: 1 };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();
  return (
    <html lang={locale} className={`${bodoni.variable} ${cormorant.variable} ${manrope.variable} ${plexMono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
