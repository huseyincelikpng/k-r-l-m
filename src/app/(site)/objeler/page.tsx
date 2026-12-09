import { getCategories, getCollections, getFilterOptions, getProductCards, type ProductFilter } from "@/lib/catalog";
import { ProductCard } from "@/components/product/ProductCard";
import { FilterBar } from "@/components/product/FilterBar";
import { PageHead } from "@/components/layout/PageHead";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Tüm objeler",
  description: "KIRILIM STUDIO'nun sipariş üzerine üretilen çağdaş akrilik objeleri: heykelsi formlar, tepsiler, duvar objeleri ve kitap tutucular.",
  path: "/objeler",
});

const num = (v?: string) => (v && /^\d+$/.test(v) ? Number(v) : undefined);

export default async function ObjectsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const sort = ["newest", "price_asc", "price_desc"].includes(sp.sirala ?? "") ? (sp.sirala as ProductFilter["sort"]) : "featured";
  const filter: ProductFilter = {
    collection: sp.koleksiyon,
    category: sp.tur,
    color: sp.renk,
    material: sp.malzeme,
    readiness: sp.durum === "available" || sp.durum === "upcoming" ? sp.durum : undefined,
    min: num(sp.min),
    max: num(sp.max),
    sort,
  };
  const [cards, collections, categories, opts] = await Promise.all([getProductCards(filter), getCollections(), getCategories(), getFilterOptions()]);

  return (
    <>
      <PageHead
        crumbs={[{ name: "Objeler", path: "/objeler" }]}
        eyebrow="Objects"
        title="Tüm objeler"
        lede="Her obje sipariş üzerine, Antalya'daki atölyelerde döküm akrilikten üretilir. Üretim süresi ürün sayfalarında ayrıca belirtilir."
      />
      <section className="container" style={{ paddingBottom: "var(--section)" }}>
        <FilterBar collections={collections} categories={categories} colors={opts.colors} values={sp} count={cards.length} />
        {cards.length === 0 ? (
          <div className="empty-state">
            <p className="display-s">Bu filtrelerle eşleşen obje yok.</p>
            <a href="/objeler" className="arrow-link">Filtreleri temizle</a>
          </div>
        ) : (
          <div className="product-grid product-grid--4">
            {cards.map((c, i) => <ProductCard key={c.product.id} card={c} priority={i < 2} />)}
          </div>
        )}
      </section>
    </>
  );
}
