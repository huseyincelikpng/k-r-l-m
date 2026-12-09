import { PageHead } from "@/components/layout/PageHead";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: "Bakım ve kullanım rehberi", description: "Akrilik objelerinizi uzun yıllar ilk günkü gibi korumak için bakım ve kullanım önerileri.", path: "/bakim-rehberi" });

const SECTIONS: [string, string[]][] = [
  ["Temizlik", ["Tozu kuru ve yumuşak bir mikrofiber bezle, bastırmadan alın.", "Lekeler için ılık su ve çok az nötr sabunla nemlendirilmiş mikrofiber bez kullanın; ardından kuru bezle kurulayın.", "Alkol, aseton, amonyaklı cam temizleyiciler, çamaşır suyu ve aşındırıcı süngerler akrilik yüzeyde kalıcı matlaşma ve çatlaklara yol açar."]],
  ["Konumlandırma", ["Objeyi şömine, radyatör, soba ve mum gibi ısı kaynaklarından uzak tutun.", "Uzun süre doğrudan ve yoğun güneş ışığına maruz bırakmayın.", "Düz ve sabit bir yüzeye yerleştirin; dar raflarda kenarlardan taşmamasına dikkat edin."]],
  ["Taşıma", ["Objeyi her zaman iki elle ve gövdesinden tutun; ince çıkıntılardan kaldırmayın.", "Geçmeli objeleri taşırken parçaları ayırarak taşıyın."]],
  ["Çizikler", ["Akrilik camdan daha dayanıklıdır ancak yüzeyi çizilebilir. Hafif çizikler için profesyonel akrilik parlatma ürünleri kullanılabilir; emin değilseniz stüdyoya danışın."]],
];

export default function CarePage() {
  return (
    <>
      <PageHead crumbs={[{ name: "Bakım rehberi", path: "/bakim-rehberi" }]} eyebrow="Care" title="Bakım ve kullanım rehberi" lede="Akrilik, doğru bakımla uzun yıllar berraklığını korur." />
      <section className="container" style={{ paddingBottom: "var(--section)" }}>
        {SECTIONS.map(([title, items], i) => (
          <div key={title} className="g12 rule" style={{ paddingBlock: 40, rowGap: 16 }}>
            <h2 className="display-s" style={{ gridColumn: "1 / span 4" }}><span className="steps__n" style={{ display: "block", marginBottom: 8 }}>{String(i + 1).padStart(2, "0")}</span>{title}</h2>
            <ul className="prose" style={{ gridColumn: "6 / span 7", listStyle: "disc", paddingLeft: "1.1em" }}>
              {items.map((t) => <li key={t}>{t}</li>)}
            </ul>
          </div>
        ))}
      </section>
    </>
  );
}
