import Link from "next/link";
import { getCollections, getProductCards } from "@/lib/catalog";
import { PageHead } from "@/components/layout/PageHead";
import { MediaImage } from "@/components/ui/Media";
import { ArrowRight } from "@/components/ui/Icons";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: "Koleksiyonlar", description: "KIRILIM STUDIO koleksiyonları: ışık, malzeme ve form üzerine kurulan obje serileri.", path: "/koleksiyonlar" });

export default async function CollectionsPage() {
  const [collections, cards] = await Promise.all([getCollections(), getProductCards()]);
  return (
    <>
      <PageHead crumbs={[{ name: "Koleksiyonlar", path: "/koleksiyonlar" }]} eyebrow="Collections" title="Koleksiyonlar" lede="Her koleksiyon tek bir malzeme sorusundan yola çıkar ve bir dizi obje ile yanıt arar." />
      <section className="container" style={{ paddingBottom: "var(--section)" }}>
        {collections.map((c) => {
          const count = cards.filter((x) => x.collection?.id === c.id).length;
          return (
            <article key={c.id} className="collection-row reveal">
              <div>
                <p className="eyebrow">Collection {c.code} · {count} obje{c.is_demo ? " · Demo veri" : ""}</p>
                <h2 className="display-l" style={{ marginTop: 12 }}>{c.name}</h2>
                <p className="lede muted" style={{ marginTop: 20 }}>{c.tagline}</p>
                <p style={{ marginTop: 28 }}><Link href={`/koleksiyonlar/${c.slug}`} className="arrow-link">Koleksiyonu keşfet <ArrowRight /></Link></p>
              </div>
              <Link href={`/koleksiyonlar/${c.slug}`} className="media" aria-label={`${c.name} koleksiyonu`}>
                <MediaImage src={c.hero_image} alt="" kind="in_situ" sizes="(min-width: 900px) 58vw, 100vw" slot={`col-${c.id}`} showConceptTag />
              </Link>
            </article>
          );
        })}
        <p className="muted small" style={{ marginTop: 48 }}>Yeni koleksiyonlar hazırlandıkça bu sayfada yayımlanacaktır.</p>
      </section>
    </>
  );
}
