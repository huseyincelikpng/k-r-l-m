import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getCollections, getProductCards } from "@/lib/catalog";
import { Breadcrumb } from "@/components/layout/PageHead";
import { ProductCard } from "@/components/product/ProductCard";
import { MediaImage } from "@/components/ui/Media";
import { pageMeta } from "@/lib/seo";

export async function generateStaticParams() {
  return (await getCollections()).map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const slug = (await params).slug;
  const col = (await getCollections()).find((x) => x.slug === slug);
  if (!col) return {};
  return pageMeta({ title: `${col.name} — Collection ${col.code}`, description: col.tagline, path: `/koleksiyonlar/${col.slug}` });
}

export default async function CollectionPage({ params }: { params: Promise<{ slug: string }> }) {
  const slug = (await params).slug;
  const collection = (await getCollections()).find((c) => c.slug === slug);
  if (!collection) notFound();
  const cards = await getProductCards({ collection: slug });

  return (
    <>
      <div className="container" style={{ paddingTop: 24 }}>
        <Breadcrumb items={[{ name: "Ana sayfa", path: "/" }, { name: "Koleksiyonlar", path: "/koleksiyonlar" }, { name: collection.name, path: `/koleksiyonlar/${slug}` }]} />
      </div>
      <section className="collection-hero container" style={{ paddingTop: 40 }}>
        <div className="g12 collection-hero__grid">
          <div className="collection-hero__media">
            <div className="media"><MediaImage src={collection.hero_image} alt={`${collection.name} koleksiyonundan katmanlı duvar objesi (konsept görsel)`} priority sizes="(min-width: 900px) 66vw, 100vw" slot="colhero" showConceptTag /></div>
          </div>
          <div className="collection-hero__text">
            <p className="eyebrow">Collection {collection.code}{collection.is_demo ? " · Demo veri" : ""}</p>
            <h1 className="feature__title">{collection.name}</h1>
            <p className="lede">{collection.tagline}</p>
          </div>
        </div>
      </section>
      <section className="container g12" style={{ paddingBottom: "var(--section)", rowGap: 32 }}>
        <p className="serif-alt" style={{ gridColumn: "1 / span 6", fontSize: "clamp(1.5rem, 1.2rem + 1vw, 2.25rem)", lineHeight: 1.3 }}>{collection.concept}</p>
        <p className="lede muted" style={{ gridColumn: "8 / span 5" }}>{collection.description}</p>
      </section>
      <section className="container" style={{ paddingBottom: "var(--section)" }} aria-labelledby="col-objects">
        <h2 id="col-objects" className="eyebrow" style={{ marginBottom: 32 }}>{cards.length} obje</h2>
        <div className="product-grid">
          {cards.map((c, i) => <ProductCard key={c.product.id} card={c} priority={i < 3} />)}
        </div>
      </section>
    </>
  );
}
