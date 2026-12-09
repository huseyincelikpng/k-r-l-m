import Link from "next/link";
import { PageHead } from "@/components/layout/PageHead";
import { MediaImage } from "@/components/ui/Media";
import { getContent } from "@/lib/catalog";
import { brand } from "@/config/brand";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: "Stüdyo hakkında", description: brand.description, path: "/studyo" });

export default async function StudioPage() {
  const c = await getContent();
  return (
    <>
      <PageHead crumbs={[{ name: "Stüdyo", path: "/studyo" }]} eyebrow="The studio" title="Malzeme ile form arasındaki ilişki üzerine." />
      <section className="container g12" style={{ paddingBottom: "var(--section)", rowGap: 48 }}>
        <div style={{ gridColumn: "1 / span 7" }} className="media media--16x9 reveal">
          <MediaImage src="art:monolith:smoke:concrete" kind="in_situ" alt="Füme akrilik obje beton bir mekânda (konsept görsel)" sizes="60vw" slot="studio-hero" showConceptTag />
        </div>
        <div style={{ gridColumn: "9 / span 4", alignSelf: "end" }} className="prose">
          <p>{brand.description}</p>
        </div>
      </section>
      <section className="section container rule">
        <div className="g12 split">
          <h2 className="display-m split__a">{c.studio.title}</h2>
          <div className="prose split__b">
            <p>{c.studio.body}</p>
            <p>Objelerimizi tek seferlik bir trend için değil, uzun yıllar birlikte yaşanacak parçalar olarak tasarlıyoruz. Her koleksiyon bir malzeme sorusuyla başlar; numune, maket ve prototip aşamalarından geçmeden satışa açılmaz.</p>
            <p>İlk aşamada malzememiz akrilik. Işığı taşıma, renklendirme ve kırma biçimi bizim için bir başlangıç noktası. Stüdyonun dili tek bir malzemeye bağlı değil: cam, metal, ahşap ve doğal taş ile çalışmalar ilerleyen koleksiyonlarda yer alacak.</p>
          </div>
        </div>
      </section>
      <section className="section inverse">
        <div className="container g12" style={{ rowGap: 40 }}>
          <div style={{ gridColumn: "1 / span 4" }}>
            <p className="eyebrow">İlkeler</p>
          </div>
          <ol className="process-list" style={{ gridColumn: "5 / span 8" }}>
            <li><span className="steps__n">01</span><div><h3>Şeffaf üretim</h3><p className="muted">Her objenin nasıl ve nerede üretildiğini, ne kadar sürdüğünü açıkça yazıyoruz.</p></div></li>
            <li><span className="steps__n">02</span><div><h3>Stok yerine sipariş</h3><p className="muted">Gereksiz üretim yapmıyoruz. Objeler sipariş geldiğinde üretilir.</p></div></li>
            <li><span className="steps__n">03</span><div><h3>Yerel iş birliği</h3><p className="muted">Antalya'daki lazer kesim, CNC ve ısıl şekillendirme atölyeleriyle çalışıyoruz.</p></div></li>
            <li><span className="steps__n">04</span><div><h3>Abartısız iddia</h3><p className="muted">Doğrulanmamış kalite belgesi, sahte sınırlı üretim ya da yapay aciliyet kullanmıyoruz.</p></div></li>
          </ol>
        </div>
      </section>
      <section className="section container" style={{ display: "flex", flexWrap: "wrap", gap: 24, justifyContent: "space-between", alignItems: "end" }}>
        <p className="display-s" style={{ maxWidth: "24ch" }}>Bir proje için stüdyo ile çalışmak ister misiniz?</p>
        <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
          <Link href="/profesyoneller" className="btn">Profesyoneller</Link>
          <Link href="/iletisim" className="btn btn--secondary">İletişim</Link>
        </div>
      </section>
    </>
  );
}
