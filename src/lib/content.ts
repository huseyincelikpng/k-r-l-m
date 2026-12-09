/**
 * Yönetici panelinden düzenlenebilen site içeriği (site_settings tablosunda "site" anahtarı).
 * Kod değiştirmeden metin güncellemek için tüm sayfa metinleri buradan okunur.
 */
export interface NavLink {
  label: string;
  href: string;
}

export interface SiteContent {
  announcement: string;
  header_nav: NavLink[];
  hero: { eyebrow: string; title: string; subtitle: string; cta_label: string; cta_href: string; image: string };
  selected: { title: string; intro: string };
  collection_feature: { eyebrow: string; title: string; body: string; image: string };
  material_study: { title: string; body: string; notes: string[] };
  made_to_order: { title: string; body: string; steps: string[] };
  studio: { title: string; body: string };
  professional: { title: string; body: string };
  newsletter: { title: string; body: string; consent_text: string; consent_version: string };
  contact: { email: string; phone: string; address: string; hours: string };
  social: { instagram: string };
  commerce: {
    shipping_fee: number; // kuruş
    free_shipping_threshold: number | null; // kuruş; null = yok
    shipping_days_min: number;
    shipping_days_max: number;
  };
  seo: { default_title: string; default_description: string };
}

export const defaultSiteContent: SiteContent = {
  announcement: "Her obje siparişinizle birlikte Antalya'daki atölyelerimizde üretilir.",
  header_nav: [
    { label: "Koleksiyon", href: "/koleksiyonlar/refraction" },
    { label: "Objeler", href: "/objeler" },
    { label: "Stüdyo", href: "/studyo" },
  ],
  hero: {
    eyebrow: "REFRACTION — COLLECTION 001",
    title: "Objects beyond the ordinary.",
    subtitle: "Işık, malzeme ve formun kesişiminde tasarlanan çağdaş objeler.",
    cta_label: "Koleksiyonu keşfet",
    cta_href: "/koleksiyonlar/refraction",
    image: "art:fold:amber:travertine",
  },
  selected: {
    title: "Seçili objeler",
    intro: "Koleksiyonun ilk dört parçası: ısıyla bükülmüş, katmanlanmış ve birbirine geçen yüzeyler.",
  },
  collection_feature: {
    eyebrow: "Collection 001",
    title: "REFRACTION",
    body:
      "REFRACTION, ışığın geometrik ve organik akrilik formlar üzerindeki dönüşümünü inceler. Her parça, yüzeyden geçen ışığın rengini, yönünü ve yoğunluğunu değiştiren bir araç olarak tasarlandı. Gün boyunca değişen ışıkla birlikte objeler de farklı okunur: sabah ince bir çizgi, öğleden sonra masaya düşen renkli bir gölge.",
    image: "art:monolith:smoke:concrete",
  },
  material_study: {
    title: "Malzeme çalışması",
    body:
      "Döküm akrilik, camdan daha hafif ve darbeye daha dayanıklıdır; kenarlarında ışığı toplar ve yüzeyine renk taşır. Kalınlık arttıkça renk derinleşir, kesim kenarı parlatıldığında ışık bir çizgi halinde yoğunlaşır.",
    notes: [
      "Kenar parlatma: ışığı bir çizgi olarak toplar.",
      "Kalınlık: 3–10 mm arası katmanlar rengin derinliğini belirler.",
      "Isıl şekillendirme: düz levha, kontrollü sıcaklıkta tek hamlede bükülür.",
    ],
  },
  made_to_order: {
    title: "Her obje, siparişinizle hayat bulur.",
    body:
      "Stok tutmuyoruz. Siparişiniz onaylandığında objeniz, birlikte çalıştığımız yerel atölyelerde kesilir, şekillendirilir ve kalite kontrolünden geçirilir. Üretim süresi her ürün sayfasında ayrıca belirtilir.",
    steps: ["Sipariş ve ödeme onayı", "Atölyede kesim ve şekillendirme", "Kalite kontrol ve paketleme", "Kargoya teslim"],
  },
  studio: {
    title: "Antalya merkezli bağımsız bir tasarım stüdyosu",
    body:
      "Tasarımlarımızı stüdyoda geliştiriyor, üretimi Antalya'daki lazer kesim, CNC ve ısıl şekillendirme atölyeleriyle birlikte yapıyoruz. Bu yapı, her objenin sürecini yakından izlememizi ve gereksiz stok üretmemeyi mümkün kılıyor.",
  },
  professional: {
    title: "Mimarlar ve profesyoneller için",
    body:
      "Projeye özel renk ve ölçü, adetli üretim, otel ve ticari mekânlar için obje seçkileri. Talebinizi iletin, stüdyo size proje bazlı bir teklif hazırlasın.",
  },
  newsletter: {
    title: "Stüdyodan haberler",
    body: "Yeni koleksiyonlar ve stüdyo notları. Ayda en fazla bir e-posta.",
    consent_text:
      "Yeni koleksiyonlar ve stüdyo haberleri hakkında e-posta almayı kabul ediyorum. İznimi dilediğim zaman geri alabilirim.",
    consent_version: "2026-12-v1",
  },
  contact: { email: "", phone: "", address: "Antalya, Türkiye", hours: "" },
  social: { instagram: "" },
  commerce: { shipping_fee: 15000, free_shipping_threshold: null, shipping_days_min: 1, shipping_days_max: 3 },
  seo: {
    default_title: "KIRILIM STUDIO — Objects beyond the ordinary.",
    default_description:
      "Antalya merkezli bağımsız tasarım stüdyosu. Işık, malzeme ve formun kesişiminde sipariş üzerine üretilen çağdaş dekoratif objeler.",
  },
};

/** Kaydedilmiş içerik ile varsayılanları derin birleştirir; eksik alanlar varsayılandan gelir. */
export function mergeContent(saved: unknown): SiteContent {
  if (!saved || typeof saved !== "object") return defaultSiteContent;
  const out: Record<string, unknown> = { ...defaultSiteContent };
  for (const [k, v] of Object.entries(saved as Record<string, unknown>)) {
    const base = (defaultSiteContent as unknown as Record<string, unknown>)[k];
    if (base && typeof base === "object" && !Array.isArray(base) && v && typeof v === "object" && !Array.isArray(v)) {
      out[k] = { ...(base as object), ...(v as object) };
    } else if (v !== undefined && v !== null) {
      out[k] = v;
    }
  }
  return out as unknown as SiteContent;
}
