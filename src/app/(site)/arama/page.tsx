import { PageHead } from "@/components/layout/PageHead";
import { ProductCard } from "@/components/product/ProductCard";
import { getJournalPosts, getProductCards } from "@/lib/catalog";
import Link from "next/link";

export const metadata = { title: "Arama", robots: { index: false } };

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = ((await searchParams).q ?? "").slice(0, 80).trim();
  const [cards, posts] = q ? await Promise.all([getProductCards({ q }), getJournalPosts()]) : [[], []];
  const lq = q.toLocaleLowerCase("tr-TR");
  const postHits = posts.filter((p) => `${p.title} ${p.excerpt}`.toLocaleLowerCase("tr-TR").includes(lq));
  return (
    <>
      <PageHead eyebrow="Search" title="Arama" size="m" />
      <section className="container" style={{ paddingBottom: "var(--section)" }}>
        <form role="search" method="get" action="/arama" className="inline-form" style={{ maxWidth: 640 }}>
          <label htmlFor="q" className="sr-only">Ara</label>
          <input id="q" name="q" type="search" className="input" defaultValue={q} placeholder="Obje adı, ürün kodu, renk, malzeme…" autoFocus maxLength={80} />
          <button type="submit" className="btn">Ara</button>
        </form>
        {q && (
          <div style={{ marginTop: 56 }}>
            <p className="result-count" role="status">“{q}” için {cards.length + postHits.length} sonuç</p>
            {cards.length > 0 && (
              <div className="product-grid product-grid--4" style={{ marginTop: 32 }}>
                {cards.map((c) => <ProductCard key={c.product.id} card={c} />)}
              </div>
            )}
            {postHits.length > 0 && (
              <ul className="stack" style={{ marginTop: 48 }}>
                {postHits.map((p) => <li key={p.id}><Link href={`/journal/${p.slug}`} className="link display-s">{p.title}</Link></li>)}
              </ul>
            )}
            {cards.length + postHits.length === 0 && (
              <div className="empty-state"><p className="display-s">Sonuç bulunamadı.</p><Link href="/objeler" className="arrow-link">Tüm objelere göz atın</Link></div>
            )}
          </div>
        )}
      </section>
    </>
  );
}
