/**
 * Arayüz metinleri. Türkçe ana dildir; İngilizce yapı hazırdır.
 * Yeni bir dil eklemek için: Dict tipine uyan bir nesne ekleyin ve `locales` dizisine kodunu yazın.
 * İçerik metinleri (ürün hikâyeleri, journal) şu an yalnızca Türkçedir; çevirileri veritabanında
 * *_en alanları olarak ileride eklenecektir (bkz. README → i18n).
 */
export const locales = ["tr", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "tr";

const tr = {
  nav: {
    collection: "Koleksiyon",
    objects: "Objeler",
    studio: "Stüdyo",
    journal: "Journal",
    materials: "Malzeme ve üretim",
    professionals: "Profesyoneller",
    custom: "Özel tasarım",
    contact: "İletişim",
    search: "Ara",
    favorites: "Favoriler",
    bag: "Alışveriş çantası",
    account: "Hesabım",
    menu: "Menü",
    close: "Kapat",
    skip: "İçeriğe geç",
  },
  product: {
    addToBag: "Alışveriş çantasına ekle",
    adding: "Ekleniyor…",
    added: "Çantaya eklendi",
    madeToOrder: "Sipariş üzerine üretilir",
    inStock: "Stokta",
    concept: "Konsept aşamasında",
    prototype: "Prototip aşamasında",
    notifyMe: "Haber ver / talep bırak",
    color: "Renk",
    taxIncluded: "Vergiler dahil",
    leadTime: "Tahmini üretim süresi",
    similar: "Benzer objeler",
    demo: "Demo veri",
    conceptImage: "Konsept görsel",
    favorite: "Favorilere ekle",
    unfavorite: "Favorilerden çıkar",
  },
  cart: {
    title: "Alışveriş çantası",
    empty: "Çantanız boş.",
    subtotal: "Ara toplam",
    shipping: "Kargo",
    free: "Ücretsiz",
    total: "Genel toplam",
    checkout: "Ödemeye geç",
    viewBag: "Çantayı görüntüle",
    remove: "Kaldır",
    note: "Sipariş notu",
    continue: "Alışverişe devam et",
  },
  footer: {
    collections: "Koleksiyonlar",
    studio: "Stüdyo",
    service: "Müşteri hizmetleri",
    legal: "Yasal",
    language: "Dil",
  },
} as const;

type DeepString<T> = { [K in keyof T]: T[K] extends string ? string : DeepString<T[K]> };
export type Dict = DeepString<typeof tr>;

const en: Dict = {
  nav: {
    collection: "Collection",
    objects: "Objects",
    studio: "Studio",
    journal: "Journal",
    materials: "Material & process",
    professionals: "Professionals",
    custom: "Custom commissions",
    contact: "Contact",
    search: "Search",
    favorites: "Favourites",
    bag: "Shopping bag",
    account: "Account",
    menu: "Menu",
    close: "Close",
    skip: "Skip to content",
  },
  product: {
    addToBag: "Add to bag",
    adding: "Adding…",
    added: "Added to bag",
    madeToOrder: "Made to order",
    inStock: "In stock",
    concept: "Concept stage",
    prototype: "Prototype stage",
    notifyMe: "Register interest",
    color: "Colour",
    taxIncluded: "Taxes included",
    leadTime: "Estimated production time",
    similar: "Related objects",
    demo: "Demo data",
    conceptImage: "Concept image",
    favorite: "Add to favourites",
    unfavorite: "Remove from favourites",
  },
  cart: {
    title: "Shopping bag",
    empty: "Your bag is empty.",
    subtotal: "Subtotal",
    shipping: "Shipping",
    free: "Free",
    total: "Total",
    checkout: "Checkout",
    viewBag: "View bag",
    remove: "Remove",
    note: "Order note",
    continue: "Continue shopping",
  },
  footer: {
    collections: "Collections",
    studio: "Studio",
    service: "Customer care",
    legal: "Legal",
    language: "Language",
  },
};

export const dictionaries: Record<Locale, Dict> = { tr, en };

export function isLocale(v: unknown): v is Locale {
  return typeof v === "string" && (locales as readonly string[]).includes(v);
}
