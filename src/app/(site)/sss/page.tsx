import Link from "next/link";
import { PageHead } from "@/components/layout/PageHead";
import { faq } from "@/lib/data/faq";
import { JsonLd, faqSchema, pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: "Sıkça sorulan sorular", description: "Sipariş, üretim süresi, iade, malzeme ve bakım hakkında sık sorulan sorular.", path: "/sss" });

export default function FaqPage() {
  const groups = [...new Set(faq.map((f) => f.group))];
  return (
    <>
      <PageHead crumbs={[{ name: "SSS", path: "/sss" }]} eyebrow="FAQ" title="Sıkça sorulan sorular" />
      <section className="container g12" style={{ paddingBottom: "var(--section)" }}>
        <div style={{ gridColumn: "1 / span 3" }}><p className="muted small">Yanıtını bulamadığınız sorular için <Link href="/iletisim" className="link">bize yazın</Link>.</p></div>
        <div style={{ gridColumn: "5 / span 8" }}>
          {groups.map((g) => (
            <div key={g} className="faq-group">
              <h2 className="eyebrow" style={{ marginBottom: 16 }}>{g}</h2>
              <div className="accordion">
                {faq.filter((f) => f.group === g).map((f) => (
                  <details key={f.q}><summary>{f.q}</summary><div className="accordion__body">{f.a}</div></details>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
      <JsonLd data={faqSchema(faq)} />
    </>
  );
}
