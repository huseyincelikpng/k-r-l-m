import { PageHead } from "@/components/layout/PageHead";
import { ProductCard } from "@/components/product/ProductCard";
import { FavFilter } from "@/components/product/FavFilter";
import { getProductCards } from "@/lib/catalog";

export const metadata = { title: "Favoriler", robots: { index: false } };

export default async function FavoritesPage() {
  const cards = await getProductCards();
  return (
    <>
      <PageHead eyebrow="Favourites" title="Favoriler" size="m" />
      <section className="container" style={{ paddingBottom: "var(--section)" }}>
        <FavFilter>
          {cards.map((c) => <ProductCard key={c.product.id} card={c} />)}
        </FavFilter>
      </section>
    </>
  );
}
