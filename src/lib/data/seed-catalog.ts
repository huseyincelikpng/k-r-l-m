import type { Category, Collection, Product, ProductCost, ProductImage, ProductVariant, Supplier, SupplierProduct } from "@/lib/types";

/**
 * DEMO VERİ — geliştirme aşamasındadır.
 * Ürün ölçüleri, fiyatları, malzeme özellikleri ve üretim süreleri gerçek prototip onayından sonra güncellenecektir.
 * Maliyet değerleri varsayımsaldır (is_estimate: true) ve gerçek satış verileriyle karıştırılmaz.
 */
const NOW = "2026-12-09T09:00:00.000Z";

export const seedCollections: Collection[] = [
  {
    id: "col-refraction",
    slug: "refraction",
    code: "001",
    name: "REFRACTION",
    tagline: "Işığın geometrik ve organik akrilik formlar üzerindeki dönüşümü.",
    concept:
      "Işık bir yüzeye çarptığında yön değiştirir, renk kazanır, yoğunlaşır ya da dağılır. REFRACTION, bu anı sabitlemeye çalışan altı objeden oluşur.",
    description:
      "Koleksiyon iki karşıt tavırla çalışır. Bir yanda ısıyla tek hamlede bükülen, organik bir kıvrıma sahip yüzeyler; diğer yanda katmanlanan, birbirine geçen, mimari ölçülerle kurulan geometriler. Ortak noktaları, ışığın içlerinden geçerken değişmesi. Tüm parçalar döküm akrilikten, Antalya'daki atölyelerde sipariş üzerine üretilir.",
    hero_image: "art:spectrum:multi:ivory",
    status: "published",
    sort: 1,
    is_demo: true,
  },
];

export const seedCategories: Category[] = [
  { id: "cat-sculptural", slug: "heykelsi-objeler", name: "Heykelsi objeler", name_en: "Sculptural objects", sort: 1 },
  { id: "cat-tray", slug: "tepsiler", name: "Tepsiler", name_en: "Trays", sort: 2 },
  { id: "cat-wall", slug: "duvar-objeleri", name: "Duvar objeleri", name_en: "Wall objects", sort: 3 },
  { id: "cat-bookends", slug: "kitap-tutucular", name: "Kitap tutucular", name_en: "Bookends", sort: 4 },
];

const base = {
  collection_id: "col-refraction",
  tax_rate: 20,
  fulfillment: "made_to_order" as const,
  stock: 0,
  status: "published" as const,
  is_demo: true,
  seo_title: null,
  seo_description: null,
  created_at: NOW,
  updated_at: NOW,
  care:
    "Yalnızca nemli, yumuşak mikrofiber bezle silin. Alkol, aseton, cam temizleyici veya aşındırıcı ürün kullanmayın. Doğrudan güneş ışığında uzun süre bırakmayın.",
  box_contents: "Obje, ürün kodu etiketi, bakım kartı, tasarım hikâyesi kartı.",
};

export const seedProducts: Product[] = [
  {
    ...base,
    id: "prd-fold",
    slug: "fold",
    code: "RF-001",
    name: "FOLD",
    subtitle: "Isıyla şekillendirilen heykelsi obje",
    category_id: "cat-sculptural",
    story:
      "FOLD, düz bir akrilik levhanın tek bir ısıl hamlede kıvrılmasıyla oluşur. Bükümün en yoğun olduğu noktada renk koyulaşır, kenarlarda ise ışık ince bir çizgi halinde toplanır. Obje, bir masa yüzeyinde ya da raf üzerinde tek başına durmak için tasarlandı.",
    material: "8 mm döküm akrilik (pleksi)",
    finish: "Parlak yüzey, alevle parlatılmış kenarlar",
    dimensions: { width_mm: 240, height_mm: 320, depth_mm: 160 },
    weight_g: 1100,
    production_method: "Lazer kesim ve ısıl şekillendirme",
    limitations:
      "Dekoratif kullanım içindir. Isı kaynaklarının (şömine, radyatör, mum) yakınında kullanmayın. Taşıyıcı veya servis amaçlı değildir.",
    lead_time_min_days: 10,
    lead_time_max_days: 15,
    base_price: 249000,
    readiness: "approved",
    featured: true,
    sort: 1,
  },
  {
    ...base,
    id: "prd-monolith",
    slug: "monolith",
    code: "RF-002",
    name: "MONOLITH",
    subtitle: "Katmanlı mimari obje",
    category_id: "cat-sculptural",
    story:
      "MONOLITH, eşit kalınlıktaki füme akrilik katmanların üst üste yerleştirilmesiyle kurulur. Yandan bakıldığında katmanlar bir çizgi ritmi oluşturur; önden bakıldığında tek bir koyu kütleye dönüşür.",
    material: "10 mm füme döküm akrilik, katmanlı",
    finish: "Mat kenarlar, parlak ön ve arka yüzey",
    dimensions: { width_mm: 120, height_mm: 380, depth_mm: 120 },
    weight_g: 2400,
    production_method: "CNC işleme ve katmanlı birleştirme",
    limitations: "Dekoratif kullanım içindir. Devrilme riskine karşı düz ve sabit bir yüzeye yerleştirin.",
    lead_time_min_days: 15,
    lead_time_max_days: 20,
    base_price: 329000,
    readiness: "prototype",
    featured: true,
    sort: 2,
  },
  {
    ...base,
    id: "prd-orbit",
    slug: "orbit",
    code: "RF-003",
    name: "ORBIT",
    subtitle: "Geçmeli geometrik obje",
    category_id: "cat-sculptural",
    story:
      "ORBIT, iki dairesel kesitin yuvalardan birbirine geçirilmesiyle ayakta durur. Yapıştırıcı kullanılmaz; form, iki parçanın birbirini taşımasıyla tamamlanır. Kobalt mavisi yüzeyler kesiştikleri yerde koyulaşır.",
    material: "6 mm kobalt mavisi döküm akrilik",
    finish: "Parlak yüzey, parlatılmış kenarlar",
    dimensions: { width_mm: 260, height_mm: 260, depth_mm: 120 },
    weight_g: 900,
    production_method: "Lazer kesim, geçmeli bağlantı",
    limitations: "Parçalar elle birleştirilir; kuvvet uygulamadan yuvalara geçirin. Dekoratif kullanım içindir.",
    lead_time_min_days: 7,
    lead_time_max_days: 12,
    base_price: 189000,
    readiness: "approved",
    featured: true,
    sort: 3,
  },
  {
    ...base,
    id: "prd-void",
    slug: "void",
    code: "RF-004",
    name: "VOID",
    subtitle: "Heykelsi dekoratif tepsi",
    category_id: "cat-tray",
    story:
      "VOID, ortasından asimetrik bir boşluk çıkarılmış yassı bir tepsidir. Boşluk, tepsinin altındaki yüzeyi kadraja alır; üzerine bırakılan küçük objeler ışıkla birlikte zemine renkli gölgeler düşürür.",
    material: "8 mm döküm akrilik",
    finish: "Parlak yüzey, yuvarlatılmış ve parlatılmış kenarlar",
    dimensions: { width_mm: 380, height_mm: 40, depth_mm: 260 },
    weight_g: 1300,
    production_method: "Lazer kesim ve ısıl şekillendirme (kenar kıvrımı)",
    limitations: "Gıda ile doğrudan temas için uygun değildir. Sıcak objeleri doğrudan yüzeye koymayın.",
    lead_time_min_days: 7,
    lead_time_max_days: 12,
    base_price: 149000,
    readiness: "approved",
    featured: true,
    sort: 4,
  },
  {
    ...base,
    id: "prd-spectrum",
    slug: "spectrum",
    code: "RF-005",
    name: "SPECTRUM",
    subtitle: "Katmanlı dekoratif duvar objesi",
    category_id: "cat-wall",
    story:
      "SPECTRUM, farklı renklerdeki transparan panellerin duvardan uzaklaşan katmanlar halinde yerleştirilmesiyle oluşur. Paneller üst üste geldikçe yeni renkler ortaya çıkar; duvara düşen gölge gün boyunca yer değiştirir.",
    material: "3 ve 5 mm çok renkli transparan döküm akrilik",
    finish: "Parlak yüzey, gizli montaj aparatı",
    dimensions: { width_mm: 600, height_mm: 800, depth_mm: 45 },
    weight_g: 3800,
    production_method: "Lazer kesim ve katmanlı birleştirme",
    limitations: "Montaj için duvar tipine uygun dübel kullanılmalıdır. Montaj aparatı kutudan çıkar, dübel dahil değildir.",
    lead_time_min_days: 20,
    lead_time_max_days: 30,
    base_price: 449000,
    readiness: "concept",
    featured: false,
    sort: 5,
  },
  {
    ...base,
    id: "prd-axis",
    slug: "axis",
    code: "RF-006",
    name: "AXIS",
    subtitle: "Mimari kitap tutucu seti",
    category_id: "cat-bookends",
    story:
      "AXIS, iki L kesitin birbirine dik konumlandırılmasıyla kurulan bir kitap tutucu setidir. Taban, kitapların ağırlığı altında sabit kalacak şekilde geniş tutuldu; dikey yüzey kitap sırtlarının arasında ince bir ışık çizgisi bırakır.",
    material: "10 mm döküm akrilik",
    finish: "Parlak yüzey, kaymaz keçe taban",
    dimensions: { width_mm: 140, height_mm: 200, depth_mm: 140 },
    weight_g: 1600,
    production_method: "Lazer kesim ve ısıl şekillendirme",
    box_contents: "2 adet kitap tutucu, ürün kodu etiketi, bakım kartı, tasarım hikâyesi kartı.",
    limitations: "Çok ağır ve büyük ciltlerde kaymayı önlemek için düz bir raf yüzeyi önerilir.",
    lead_time_min_days: 7,
    lead_time_max_days: 12,
    base_price: 219000,
    readiness: "approved",
    featured: false,
    sort: 6,
  },
];

const v = (
  id: string,
  product_id: string,
  sku: string,
  color_name: string,
  color_hex: string,
  extra: Partial<ProductVariant> = {},
): ProductVariant => ({
  id,
  product_id,
  sku,
  color_name,
  color_hex,
  material_note: "",
  price: null,
  lead_time_max_days: null,
  is_default: false,
  status: "published",
  sort: 1,
  ...extra,
});

export const seedVariants: ProductVariant[] = [
  v("var-fold-amber", "prd-fold", "RF-001-AMB", "Amber", "#B4652E", { is_default: true }),
  v("var-monolith-smoke", "prd-monolith", "RF-002-SMK", "Füme", "#3E3A36", { is_default: true }),
  v("var-orbit-cobalt", "prd-orbit", "RF-003-COB", "Kobalt mavisi", "#2C4C9A", { is_default: true }),
  v("var-void-amber", "prd-void", "RF-004-AMB", "Amber", "#B4652E", { is_default: true }),
  v("var-void-clear", "prd-void", "RF-004-CLR", "Şeffaf", "#DCE3E2", { price: 139000, sort: 2 }),
  v("var-spectrum-multi", "prd-spectrum", "RF-005-MLT", "Çok renkli", "#7A6A9A", { is_default: true }),
  v("var-axis-clear", "prd-axis", "RF-006-CLR", "Şeffaf", "#DCE3E2", { is_default: true }),
  v("var-axis-smoke", "prd-axis", "RF-006-SMK", "Füme", "#3E3A36", { price: 229000, sort: 2 }),
];

const SHAPE: Record<string, string> = {
  "prd-fold": "fold",
  "prd-monolith": "monolith",
  "prd-orbit": "orbit",
  "prd-void": "void",
  "prd-spectrum": "spectrum",
  "prd-axis": "axis",
};

const TINT: Record<string, string> = {
  "var-fold-amber": "amber",
  "var-monolith-smoke": "smoke",
  "var-orbit-cobalt": "cobalt",
  "var-void-amber": "amber",
  "var-void-clear": "clear",
  "var-spectrum-multi": "multi",
  "var-axis-clear": "clear",
  "var-axis-smoke": "smoke",
};

const VIEWS: { kind: ProductImage["kind"]; backdrop: string; label: string }[] = [
  { kind: "front", backdrop: "ivory", label: "ön görünüş" },
  { kind: "side", backdrop: "ivory", label: "yan görünüş" },
  { kind: "detail", backdrop: "black", label: "kenar detayı" },
  { kind: "in_situ", backdrop: "travertine", label: "mekân içinde" },
  { kind: "back", backdrop: "concrete", label: "arka görünüş" },
];

export const seedImages: ProductImage[] = seedVariants.flatMap((variant) => {
  const product = seedProducts.find((p) => p.id === variant.product_id)!;
  return VIEWS.map((view, i) => ({
    id: `img-${variant.id}-${view.kind}`,
    product_id: variant.product_id,
    variant_id: variant.id,
    src: `art:${SHAPE[variant.product_id]}:${TINT[variant.id]}:${view.backdrop}`,
    alt: `${product.name} ${variant.color_name.toLowerCase()} — ${view.label} (konsept görsel)`,
    kind: view.kind,
    sort: i + 1,
    is_concept: true,
  }));
});

export const seedCosts: ProductCost[] = seedProducts.map((p) => ({
  id: `cost-${p.slug}`,
  product_id: p.id,
  production_cost: Math.round(p.base_price * 0.32),
  packaging_cost: 12000,
  shipping_cost: 18000,
  commission_rate: 3.5,
  ad_cost_per_unit: 15000,
  other_cost: 0,
  is_estimate: true,
  updated_at: NOW,
}));

export const seedSuppliers: Supplier[] = [
  {
    id: "sup-demo-a",
    name: "Örnek Atölye A (demo kayıt)",
    contact_person: "—",
    phone: "",
    email: "",
    address: "",
    methods: ["Lazer kesim", "Isıl şekillendirme"],
    materials: ["Döküm akrilik 3–10 mm"],
    unit_price_note: "Demo kayıt — gerçek teklif girilmedi.",
    batch_price_note: "",
    avg_lead_days: 10,
    notes: "Gerçek atölye bilgileri girildiğinde bu kayıt silinmelidir.",
    active: true,
    created_at: NOW,
  },
];

export const seedSupplierProducts: SupplierProduct[] = [];
