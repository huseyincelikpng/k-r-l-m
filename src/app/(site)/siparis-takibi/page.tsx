import { PageHead } from "@/components/layout/PageHead";
import { TrackForm } from "@/components/forms/TrackForm";
import { pageMeta } from "@/lib/seo";

export const metadata = { ...pageMeta({ title: "Sipariş takibi", description: "Sipariş numaranız ve e-posta adresinizle siparişinizin üretim durumunu takip edin.", path: "/siparis-takibi" }), robots: { index: false } };

export default async function TrackPage({ searchParams }: { searchParams: Promise<{ no?: string }> }) {
  const { no } = await searchParams;
  return (
    <>
      <PageHead crumbs={[{ name: "Sipariş takibi", path: "/siparis-takibi" }]} eyebrow="Order status" title="Sipariş takibi" lede="Objeniz sipariş üzerine üretildiği için her adımı buradan izleyebilirsiniz." size="m" />
      <section className="container" style={{ paddingBottom: "var(--section)" }}>
        <TrackForm initialNumber={no && /^[A-Z0-9-]{6,24}$/.test(no) ? no : ""} />
      </section>
    </>
  );
}
