import type { JournalPost, LegalDocument } from "@/lib/types";

const NOW = "2026-12-09T09:00:00.000Z";

export const seedJournal: JournalPost[] = [
  {
    id: "jp-1",
    slug: "akrilikte-renk-ve-kalinlik",
    title: "Akrilikte renk ve kalınlık",
    excerpt: "Aynı renk, farklı kalınlıklarda neden bambaşka görünür? Malzeme numuneleri üzerine notlar.",
    category: "Malzeme",
    cover: "art:monolith:smoke:black",
    author: "KIRILIM STUDIO",
    status: "published",
    published_at: "2026-11-20T09:00:00.000Z",
    body: [
      "Transparan bir akrilik levhanın rengi, yalnızca pigmentten değil kalınlıktan da gelir. Işık malzemenin içinde ne kadar uzun yol alırsa renk o kadar doyar. 3 mm'lik bir amber levha bal rengi bir filtre gibi okunurken, 10 mm'de neredeyse koyu bir kehribara dönüşür.",
      "## Kenar: ışığın toplandığı yer",
      "Levhanın yüzeyine giren ışığın bir kısmı içeride yansıyarak kenarlara taşınır. Bu yüzden parlatılmış bir kesim kenarı, yüzeyin kendisinden daha parlak görünür. REFRACTION'daki tüm objelerde kenarların nasıl işleneceğine bu etkiye göre karar verdik.",
      "## Numune çalışması",
      "Koleksiyon öncesinde altı renk ve dört kalınlıkta numuneler kestirdik ve her birini gün ışığında, sıcak ve soğuk yapay ışık altında fotoğrafladık. Bu notlar, ürün sayfalarındaki malzeme bilgilerinin de temelini oluşturuyor.",
    ],
  },
  {
    id: "jp-2",
    slug: "refraction-ilk-eskizler",
    title: "REFRACTION: ilk eskizler",
    excerpt: "Koleksiyonun ilk fikirleri, kağıt maketler ve neden bazı formlardan vazgeçtiğimiz.",
    category: "Koleksiyon",
    cover: "art:fold:amber:ivory",
    author: "KIRILIM STUDIO",
    status: "published",
    published_at: "2026-10-28T09:00:00.000Z",
    body: [
      "REFRACTION, kağıttan katlanmış küçük maketlerle başladı. Kağıt, akriliğin ısıl şekillendirmede nasıl davranacağına dair kaba ama hızlı bir fikir veriyor: nerede gerileceğini, hangi açıda kendini taşıyabileceğini.",
      "## Tek hamle kuralı",
      "FOLD için kendimize bir kural koyduk: levha yalnızca bir kez ısıtılıp tek hamlede bükülecek. İkinci bir müdahale yüzeyde iz bırakıyor ve formun doğallığını bozuyordu.",
      "Bu yazıdaki görseller, prototip öncesi konsept çalışmalarıdır; gerçek üretim fotoğrafları prototip onayından sonra paylaşılacaktır.",
    ],
  },
  {
    id: "jp-3",
    slug: "atolyede-bir-gun",
    title: "Atölyede bir gün",
    excerpt: "Lazer kesimden ısıl şekillendirmeye: bir objenin atölyedeki yolculuğu.",
    category: "Üretim",
    cover: "art:orbit:cobalt:concrete",
    author: "KIRILIM STUDIO",
    status: "published",
    published_at: "2026-10-05T09:00:00.000Z",
    body: [
      "Bir sipariş onaylandığında ilk adım, objenin kesim dosyasının ilgili atölyeye iletilmesidir. Dosya, malzeme kalınlığı, renk ve kenar işçiliği bilgileriyle birlikte bir üretim fişine dönüşür.",
      "## Kesim, şekillendirme, kontrol",
      "Lazer kesimden çıkan parçaların koruyucu filmi, şekillendirme aşamasına kadar sökülmez. Isıl şekillendirme kalıp üzerinde yapılır; ardından kenarlar parlatılır. Her obje stüdyoya döndüğünde ölçü, yüzey ve kenar kontrolünden geçer.",
      "Bu süreç bize stok tutmadan çalışma imkânı veriyor; karşılığında üretim süresini her ürün sayfasında açıkça belirtiyoruz.",
    ],
  },
];

const DRAFT_NOTE =
  "BU METİN TASLAKTIR. Köşeli parantez içindeki alanlar gerçek işletme bilgileriyle doldurulmalı ve metin yayına alınmadan önce bir hukukçu ve mali müşavir tarafından kontrol edilmelidir.";

const SELLER = [
  "Satıcı unvanı: [ŞİRKET UNVANI]",
  "Adres: [AÇIK ADRES], Antalya, Türkiye",
  "Vergi dairesi / numarası: [VERGİ DAİRESİ] / [VERGİ NO]",
  "MERSİS numarası: [MERSİS NO]",
  "E-posta: [E-POSTA] — Telefon: [TELEFON]",
  "KEP adresi: [KEP ADRESİ]",
];

const doc = (slug: string, title: string, body: string[]): LegalDocument => ({
  id: `legal-${slug}`,
  slug,
  title,
  version: "0.1-taslak",
  body: [DRAFT_NOTE, ...body],
  is_draft: true,
  updated_at: NOW,
});

export const seedLegal: LegalDocument[] = [
  doc("satici-bilgileri", "Satıcı ve şirket bilgileri", ["## Satıcı", ...SELLER]),
  doc("on-bilgilendirme-formu", "Ön bilgilendirme formu", [
    "## 1. Satıcı",
    ...SELLER,
    "## 2. Sözleşme konusu mal",
    "Malın temel nitelikleri, vergiler dahil toplam satış fiyatı, ödeme şekli ve teslimat bilgileri sipariş özetinde gösterilir ve bu formun ayrılmaz parçasıdır.",
    "## 3. Üretim ve teslimat",
    "Ürünler sipariş üzerine üretilir. Her ürün için tahmini üretim süresi ürün sayfasında ve sipariş özetinde ayrıca belirtilir. Teslimat, yasal azami süre olan 30 günü aşmayacak şekilde planlanır; bu süreyi aşacak ürünlerde tüketiciye sipariş öncesinde bilgi verilir ve açık onayı alınır.",
    "## 4. Cayma hakkı",
    "Tüketici, malı teslim aldığı tarihten itibaren 14 gün içinde herhangi bir gerekçe göstermeksizin ve cezai şart ödemeksizin sözleşmeden cayma hakkına sahiptir. Standart bir ürünün sipariş üzerine üretilmesi, tek başına cayma hakkını ortadan kaldırmaz.",
    "Tüketicinin istekleri veya kişisel ihtiyaçları doğrultusunda hazırlanan (özel ölçü, özel renk, kişiye özel tasarım gibi) mallarda cayma hakkı Mesafeli Sözleşmeler Yönetmeliği'nin ilgili istisnası kapsamında değerlendirilebilir. Bu durum ilgili teklifte ve sipariş öncesinde açıkça belirtilir.",
    "## 5. Şikâyet ve itiraz",
    "Tüketici, şikâyet ve itirazlarını yürürlükteki parasal sınırlar dahilinde tüketici hakem heyetine veya tüketici mahkemesine iletebilir.",
  ]),
  doc("mesafeli-satis-sozlesmesi", "Mesafeli satış sözleşmesi", [
    "## Madde 1 — Taraflar",
    ...SELLER,
    "Alıcı: Sipariş sırasında bilgileri girilen kişi.",
    "## Madde 2 — Konu",
    "İşbu sözleşmenin konusu, alıcının satıcıya ait internet sitesi üzerinden elektronik ortamda siparişini verdiği, nitelikleri ve satış fiyatı sipariş özetinde belirtilen malın satışı ve teslimine ilişkin olarak 6502 sayılı Tüketicinin Korunması Hakkında Kanun ve Mesafeli Sözleşmeler Yönetmeliği hükümleri gereğince tarafların hak ve yükümlülüklerinin belirlenmesidir.",
    "## Madde 3 — Sipariş üzerine üretim",
    "Ürünler stoktan değil, sipariş üzerine üretilir. Tahmini üretim ve teslimat süresi sipariş özetinde belirtilir. Üretim sırasında oluşabilecek gecikmeler alıcıya yazılı olarak bildirilir.",
    "## Madde 4 — Ödeme",
    "Ödeme, sitede belirtilen ödeme kuruluşu aracılığıyla alınır. Kart bilgileri satıcı tarafından saklanmaz.",
    "## Madde 5 — Cayma hakkı",
    "Ön bilgilendirme formunun 4. maddesinde belirtilen koşullar geçerlidir. Cayma bildirimi için sitedeki cayma hakkı bildirim formu kullanılabilir.",
    "## Madde 6 — Yetkili merci",
    "Uyuşmazlıklarda tüketici hakem heyetleri ve tüketici mahkemeleri yetkilidir.",
  ]),
  doc("kvkk-aydinlatma-metni", "KVKK aydınlatma metni", [
    "## Veri sorumlusu",
    "6698 sayılı Kişisel Verilerin Korunması Kanunu uyarınca veri sorumlusu [ŞİRKET UNVANI]'dır.",
    "## İşlenen veriler ve amaçlar",
    "Kimlik ve iletişim bilgileri (ad soyad, e-posta, telefon), teslimat ve fatura adresi, sipariş ve işlem bilgileri; siparişin kurulması ve ifası, fatura düzenlenmesi, yasal yükümlülüklerin yerine getirilmesi ve müşteri taleplerinin yanıtlanması amaçlarıyla işlenir.",
    "Pazarlama amaçlı e-posta gönderimi yalnızca ayrıca verilen açık izin ile yapılır; bu izin sipariş verme şartı değildir.",
    "## Aktarım",
    "Veriler, siparişin ifası için gerekli olduğu ölçüde ödeme kuruluşu, kargo şirketi, barındırma ve e-posta hizmet sağlayıcılarıyla paylaşılabilir. Üretim atölyelerine müşteri kimlik ve iletişim bilgisi aktarılmaz.",
    "## Haklarınız",
    "Kanun'un 11. maddesi kapsamındaki haklarınızı [E-POSTA] adresine başvurarak kullanabilirsiniz.",
  ]),
  doc("gizlilik-politikasi", "Gizlilik politikası", [
    "Bu politika, sitemizi kullanırken toplanan verilerin nasıl işlendiğini açıklar. Kişisel verilerin işlenmesine ilişkin ayrıntılar KVKK aydınlatma metninde yer alır.",
    "Kart bilgileriniz sunucularımızda saklanmaz; ödemeler ödeme kuruluşunun güvenli sayfasında alınır.",
    "Favoriler ve alışveriş çantası, hesap açılmadıkça yalnızca tarayıcınızda saklanır.",
  ]),
  doc("cerez-politikasi", "Çerez politikası", [
    "Sitemiz yalnızca zorunlu çerezler ve tarayıcı depolaması kullanır: dil tercihi, alışveriş çantası, oturum ve çerez tercihinizin kaydı.",
    "Şu anda analitik veya reklam çerezi kullanılmamaktadır. İleride kullanılması halinde, bu çerezler yalnızca açık onayınızdan sonra etkinleştirilir ve bu metin güncellenir.",
  ]),
  doc("teslimat-ve-iade", "Teslimat ve iade koşulları", [
    "## Teslimat",
    "Siparişler, ürün sayfasında belirtilen üretim süresinin ardından anlaşmalı kargo firması ile gönderilir. Kargo takip numarası, sipariş takibi sayfasında ve hesabınızda görüntülenir.",
    "## Hasarlı teslimat",
    "Paket hasarlı ulaştıysa kargo görevlisine tutanak tutturmanızı ve 48 saat içinde fotoğraflarla bize ulaşmanızı rica ederiz. Hasarlı ürünler yeniden üretilir veya bedeli iade edilir.",
    "## İade",
    "Standart ürünlerde teslimattan itibaren 14 günlük cayma hakkınız bulunur. Ürünün kullanılmamış ve orijinal ambalajında olması gerekir. İade kargo bedeli [BELİRLENECEK].",
    "Kişiye özel ölçü veya renkte üretilen ürünlerin iade koşulları teklif aşamasında ayrıca bildirilir.",
  ]),
  doc("cayma-hakki-formu", "Cayma hakkı bildirim formu", [
    "Bu formu yalnızca sözleşmeden cayma hakkınızı kullanmak istediğinizde doldurup [E-POSTA] adresine gönderiniz.",
    "Alıcı: [SATICI UNVANI VE ADRESİ]",
    "Bu formla aşağıdaki malların satışına ilişkin sözleşmeden cayma hakkımı kullandığımı bildiririm:",
    "Sipariş numarası: ________  Sipariş tarihi: ________  Teslim tarihi: ________",
    "Ad soyad: ________  Adres: ________",
    "İmza (yalnızca kağıt üzerinde gönderiliyorsa): ________  Tarih: ________",
  ]),
];

export const LEGAL_REQUIRED_FOR_CHECKOUT = ["on-bilgilendirme-formu", "mesafeli-satis-sozlesmesi"] as const;
