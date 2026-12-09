import { PageHead } from "@/components/layout/PageHead";
import { TradeForm } from "@/components/forms/TradeForm";
import { getProductCards } from "@/lib/catalog";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: "Özel tasarım talepleri", description: "Özel renk, ölçü veya kişiye özel obje talepleri için stüdyoya ulaşın.", path: "/ozel-tasarim" });

export default async function CustomPage() {
  const products = (await getProductCards()).map((c) => ({ code: c.product.code, name: c.product.name }));
  return (
    <>
      <PageHead crumbs={[{ name: "Özel tasarım", path: "/ozel-tasarim" }]} eyebrow="Commissions" title="Özel tasarım talepleri" lede="Mevcut bir objenin farklı renk veya ölçüde üretimi ya da size özel bir obje için talebinizi iletin." />
      <section className="container g12" style={{ rowGap: 48, paddingBottom: "var(--section)" }}>
        <div style={{ gridColumn: "1 / span 4" }} className="stack">
          <p className="notice">Her talep, malzeme ve üretim yöntemine uygunluğu açısından değerlendirilir. Fiyat ve süre, değerlendirme sonrasında yazılı teklif olarak iletilir.</p>
          <p className="notice notice--amber small">Size özel ölçü, renk veya tasarımla hazırlanan ürünlerde cayma hakkına ilişkin koşullar teklif aşamasında ayrıca ve açıkça bildirilir.</p>
        </div>
        <div style={{ gridColumn: "6 / span 7" }}>
          <TradeForm kind="custom" products={products} />
        </div>
      </section>
    </>
  );
}
