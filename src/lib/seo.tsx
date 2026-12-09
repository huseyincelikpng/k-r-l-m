import type { Metadata } from "next";
import { brand } from "@/config/brand";
import type { SiteContent } from "@/lib/content";
import type { JournalPost, Product, ProductVariant } from "@/lib/types";

const siteUrl = () => (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
export const absUrl = (path: string) => `${siteUrl()}${path.startsWith("/") ? path : `/${path}`}`;

/** Sayfa bazlı metadata: başlık, açıklama, kanonik URL, OG ve Twitter kartları. */
export function pageMeta({
  title,
  description,
  path,
  image,
  type = "website",
}: {
  title: string;
  description: string;
  path: string;
  image?: string;
  type?: "website" | "article";
}): Metadata {
  const images = image ? [{ url: image }] : [{ url: "/opengraph-image" }];
  return {
    title,
    description,
    alternates: { canonical: path, languages: { "tr-TR": path, "x-default": path } },
    openGraph: { title, description, url: path, type, images, siteName: brand.fullName, locale: "tr_TR" },
    twitter: { card: "summary_large_image", title, description },
  };
}

/** JSON-LD — veriler JSON.stringify ile kaçışlanır; "<" karakteri ayrıca kodlanarak script kırılması önlenir. */
export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\u003c") }}
    />
  );
}

export function organizationSchema(content: SiteContent) {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: brand.fullName,
    url: siteUrl(),
    logo: absUrl("/brand/logo-vertical-dark.svg"),
    slogan: brand.slogan.en,
    description: brand.description,
    address: { "@type": "PostalAddress", addressLocality: "Antalya", addressCountry: "TR" },
    ...(content.contact.email ? { email: content.contact.email } : {}),
    ...(content.social.instagram ? { sameAs: [content.social.instagram] } : {}),
  };
}

export function breadcrumbSchema(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: absUrl(it.path) })),
  };
}

export function productSchema(p: Product, variants: ProductVariant[], purchasable: boolean) {
  const prices = variants.length ? variants.map((v) => v.price ?? p.base_price) : [p.base_price];
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: `${p.name} — ${p.subtitle}`,
    sku: p.code,
    description: p.story,
    material: p.material,
    brand: { "@type": "Brand", name: brand.fullName },
    url: absUrl(`/objeler/${p.slug}`),
    width: { "@type": "QuantitativeValue", value: p.dimensions.width_mm, unitCode: "MMT" },
    height: { "@type": "QuantitativeValue", value: p.dimensions.height_mm, unitCode: "MMT" },
    depth: { "@type": "QuantitativeValue", value: p.dimensions.depth_mm, unitCode: "MMT" },
    weight: { "@type": "QuantitativeValue", value: p.weight_g, unitCode: "GRM" },
    ...(purchasable
      ? {
          offers: {
            "@type": "AggregateOffer",
            priceCurrency: "TRY",
            lowPrice: (Math.min(...prices) / 100).toFixed(2),
            highPrice: (Math.max(...prices) / 100).toFixed(2),
            offerCount: prices.length,
            availability: p.fulfillment === "in_stock" ? "https://schema.org/InStock" : "https://schema.org/MadeToOrder",
          },
        }
      : {}),
  };
}

export function articleSchema(post: JournalPost) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.excerpt,
    datePublished: post.published_at,
    author: { "@type": "Organization", name: post.author },
    publisher: { "@type": "Organization", name: brand.fullName },
    mainEntityOfPage: absUrl(`/journal/${post.slug}`),
  };
}

export function faqSchema(items: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((i) => ({ "@type": "Question", name: i.q, acceptedAnswer: { "@type": "Answer", text: i.a } })),
  };
}
