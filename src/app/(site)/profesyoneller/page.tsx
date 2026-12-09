import { PageHead } from "@/components/layout/PageHead";
import { TradeForm } from "@/components/forms/TradeForm";
import { MediaImage } from "@/components/ui/Media";
import { getProductCards } from "@/lib/catalog";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Mimarlar ve profesyoneller",
  description: "Mimarlar, iç mimarlar, oteller ve ticari mekânlar için proje bazlı adetli üretim, özel renk ve ölçü talepleri.",
  path: "/profesyoneller",
});

const SERVICES = [
  ["Proje bazlı adetli üretim", "Koleksiyondaki objelerin proje ölçeğinde üretimi; teslim planı projenizin takvimine göre hazırlanır."],
  ["Mimar ve iç mimar iş birlikleri", "Mekâna özel obje seçkileri ve numune süreci."],
  ["Kurumsal hediye", "Ürün kodu etiketli, bakım kartlı ambalajla kurumsal hediye seçkileri."],
  ["Otel ve ticari mekânlar", "Lobi, oda ve ortak alanlar için duvar objeleri ve heykelsi parçalar."],
  ["Özel renk ve ölçü", "Malzeme ve üretim yöntemine uygun olduğu ölçüde renk ve ölçü uyarlaması."],
];

export default async function ProfessionalsPage() {
  const products = (await getProductCards()).map((c) => ({ code: c.product.code, name: c.product.name }));
  return (
    <>
      <PageHead crumbs={[{ name: "Profesyoneller", path: "/profesyoneller" }]} eyebrow="Trade / Professionals" title="Mimarlar ve profesyoneller için" lede="Talebinizi iletin; stüdyo malzeme, üretim ve teslim koşullarını değerlendirerek proje bazlı bir teklif hazırlasın. Otomatik fiyat verilmez." />
      <section className="container g12" style={{ rowGap: 48, paddingBottom: "var(--section)" }}>
        <div style={{ gridColumn: "1 / span 5" }} className="stack">
          <div className="media media--4x5"><MediaImage src="art:spectrum:multi:concrete" kind="in_situ" alt="Katmanlı duvar objesi bir otel lobisinde (konsept görsel)" sizes="40vw" slot="pro-page" showConceptTag /></div>
          <ul className="notes" style={{ marginTop: 40 }}>
            {SERVICES.map(([t, d]) => (
              <li key={t}><div><strong style={{ fontWeight: 500 }}>{t}</strong><p className="muted">{d}</p></div></li>
            ))}
          </ul>
        </div>
        <div style={{ gridColumn: "7 / span 6" }}>
          <h2 className="display-s" style={{ marginBottom: 32 }}>Proje talebi</h2>
          <TradeForm kind="trade" products={products} />
        </div>
      </section>
    </>
  );
}
