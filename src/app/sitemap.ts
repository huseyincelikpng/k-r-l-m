import type { MetadataRoute } from "next";
import { getCollections, getJournalPosts, getLegalDocs, getProductCards } from "@/lib/catalog";

// Katalog değiştikçe güncel kalsın: saatte bir yeniden üretilir.
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const site = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
  const u = (p: string, priority = 0.6, lastModified?: string): MetadataRoute.Sitemap[number] => ({
    url: `${site}${p}`,
    lastModified: lastModified ? new Date(lastModified) : undefined,
    priority,
    alternates: { languages: { "tr-TR": `${site}${p}` } },
  });
  const [cards, collections, posts, legal] = await Promise.all([getProductCards(), getCollections(), getJournalPosts(), getLegalDocs()]);
  return [
    u("/", 1),
    u("/objeler", 0.9),
    u("/koleksiyonlar", 0.8),
    ...collections.map((c) => u(`/koleksiyonlar/${c.slug}`, 0.8)),
    ...cards.map((c) => u(`/objeler/${c.product.slug}`, 0.9, c.product.updated_at)),
    u("/studyo"), u("/malzeme-ve-uretim"), u("/journal"),
    ...posts.map((p) => u(`/journal/${p.slug}`, 0.5, p.published_at ?? undefined)),
    u("/profesyoneller"), u("/ozel-tasarim"), u("/iletisim"), u("/sss"), u("/bakim-rehberi"), u("/teslimat-ve-iade"),
    ...legal.filter((d) => !d.is_draft).map((d) => u(`/yasal/${d.slug}`, 0.2, d.updated_at)),
  ];
}
