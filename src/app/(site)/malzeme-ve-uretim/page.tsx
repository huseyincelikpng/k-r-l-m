import Link from "next/link";
import { PageHead } from "@/components/layout/PageHead";
import { MediaImage } from "@/components/ui/Media";
import { getContent } from "@/lib/catalog";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Malzeme ve üretim süreçleri",
  description: "Döküm akrilik, lazer kesim, CNC işleme, katmanlı birleştirme, geçmeli bağlantılar ve ısıl şekillendirme: objelerimizin nasıl üretildiği.",
  path: "/malzeme-ve-uretim",
});

const METHODS = [
  { t: "Lazer kesim", d: "Döküm akrilik levhalar, stüdyoda hazırlanan vektör dosyalarıyla lazer kesimle şekillendirilir. Lazer, kenarı aynı anda eritip parlatır; ışığın toplandığı o ince çizgi buradan gelir." },
  { t: "CNC işleme", d: "Kalın katmanlar ve hassas yuvalar CNC frezede işlenir. Mat ya da parlatılmış kenar seçimi objenin ışıkla ilişkisini belirler." },
  { t: "Katmanlı birleştirme", d: "Aynı ya da farklı renklerde katmanlar üst üste yerleştirilerek derinlik kazanan formlar elde edilir. Katman sayısı ve aralığı her obje için ayrıca planlanır." },
  { t: "Geçmeli bağlantılar", d: "Bazı objelerde yapıştırıcı kullanmıyoruz: parçalar yuvalarla birbirine geçer ve birbirini taşır. Böylece obje sökülüp yeniden kurulabilir." },
  { t: "Isıl şekillendirme", d: "Düz levha, kontrollü sıcaklıkta yumuşatılıp kalıp üzerinde tek hamlede bükülür. Her büküm elde yapıldığı için kıvrımlarda küçük farklılıklar oluşabilir." },
];

export default async function MaterialsPage() {
  const c = await getContent();
  return (
    <>
      <PageHead crumbs={[{ name: "Malzeme ve üretim", path: "/malzeme-ve-uretim" }]} eyebrow="Material & process" title="Malzeme ve üretim süreçleri" lede={c.material_study.body} />
      <section className="container g12" style={{ rowGap: 24 }}>
        <div className="media media--3x4 reveal" style={{ gridColumn: "1 / span 4" }}><MediaImage src="art:fold:amber:black" kind="detail" alt="Amber akrilik kenar detayı (konsept görsel)" sizes="33vw" slot="m1" showConceptTag /></div>
        <div className="media media--3x4 reveal" style={{ gridColumn: "5 / span 4", marginTop: "clamp(0px, 8vw, 140px)" }}><MediaImage src="art:orbit:cobalt:black" kind="detail" alt="Kobalt akrilik geçmeli bağlantı detayı (konsept görsel)" sizes="33vw" slot="m2" /></div>
        <div className="media media--3x4 reveal" style={{ gridColumn: "9 / span 4" }}><MediaImage src="art:void:clear:concrete" kind="detail" alt="Şeffaf akrilik tepsi kenarı (konsept görsel)" sizes="33vw" slot="m3" /></div>
      </section>
      <section className="section container">
        <div className="g12 split">
          <div className="split__a split__sticky">
            <p className="eyebrow">Yöntemler</p>
            <h2 className="display-m" style={{ marginTop: 16 }}>3D baskı kullanmıyoruz.</h2>
            <p className="muted" style={{ marginTop: 16 }}>Tüm objeler levha malzemeden, atölyede çıkarımsal ve şekillendirici yöntemlerle üretilir.</p>
          </div>
          <ol className="process-list split__b">
            {METHODS.map((m, i) => (
              <li key={m.t} className="reveal">
                <span className="steps__n">{String(i + 1).padStart(2, "0")}</span>
                <div><h3>{m.t}</h3><p className="muted">{m.d}</p></div>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <section className="section inverse">
        <div className="container g12" style={{ rowGap: 32 }}>
          <div style={{ gridColumn: "1 / span 6" }}>
            <p className="eyebrow">Made to order</p>
            <h2 className="display-l" style={{ marginTop: 16 }}>{c.made_to_order.title}</h2>
          </div>
          <div style={{ gridColumn: "8 / span 5", alignSelf: "end" }} className="stack">
            <p className="lede">{c.made_to_order.body}</p>
            <p className="muted small">Kalite kontrol: her obje stüdyoya döndüğünde ölçü toleransı, yüzey (çizik, kabarcık, çatlak) ve kenar işçiliği açısından kontrol edilir. Standardı karşılamayan parçalar yeniden üretilir.</p>
            <Link href="/objeler" className="btn btn--secondary" style={{ justifySelf: "start" }}>Objeleri gör</Link>
          </div>
        </div>
      </section>
      <section className="section container">
        <div className="g12 split">
          <h2 className="display-m split__a">Ambalaj</h2>
          <div className="prose split__b">
            <p>Objeler Gallery Ivory renginde, wordmark baskılı bir kutuda gönderilir. Akrilik yüzeyler koruyucu film ve darbe emici iç ambalajla korunur.</p>
            <p>Kutunun içinde ürün kodu etiketi, bakım kartı ve tasarım hikâyesi kartı bulunur. Kartlardaki QR kod, objenin bu sitedeki hikâye ve bakım sayfasına yönlendirir.</p>
          </div>
        </div>
      </section>
    </>
  );
}
