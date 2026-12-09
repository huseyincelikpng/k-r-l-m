import "server-only";
import { cache } from "react";
import { getStore } from "@/lib/data/store";
import { mergeContent, type SiteContent } from "@/lib/content";
import type { Category, Collection, JournalPost, LegalDocument, Product, ProductImage, ProductVariant } from "@/lib/types";

/** Müşteriye açık katalog sorguları. Maliyet / tedarikçi verisi bu modülden asla dönmez. */

export interface ProductCardData {
  product: Product;
  collection: Collection | null;
  variants: ProductVariant[];
  images: ProductImage[]; // varsayılan varyantın görselleri
  priceFrom: number;
  hasMultiplePrices: boolean;
}

export const getContent = cache(async (): Promise<SiteContent> => {
  try {
    return mergeContent(await getStore().getSetting("site"));
  } catch (e) {
    console.error("[content] site_settings okunamadı", (e as Error).message);
    return mergeContent(null);
  }
});

export const getCollections = cache(async (): Promise<Collection[]> =>
  (await getStore().list("collections", { eq: { status: "published" }, order: { column: "sort" } })),
);

export const getCategories = cache(async (): Promise<Category[]> =>
  getStore().list("categories", { order: { column: "sort" } }),
);

const getAllPublished = cache(async () => {
  const store = getStore();
  const [products, variants, images, collections] = await Promise.all([
    store.list("products", { eq: { status: "published" }, order: { column: "sort" } }),
    store.list("product_variants", { eq: { status: "published" }, order: { column: "sort" } }),
    store.list("product_images", { order: { column: "sort" } }),
    store.list("collections"),
  ]);
  return { products, variants, images, collections };
});

function toCard(p: Product, all: Awaited<ReturnType<typeof getAllPublished>>): ProductCardData {
  const variants = all.variants.filter((v) => v.product_id === p.id);
  const def = variants.find((v) => v.is_default) ?? variants[0] ?? null;
  const images = all.images.filter((i) => i.product_id === p.id && (i.variant_id === null || i.variant_id === def?.id));
  const prices = variants.length ? variants.map((v) => v.price ?? p.base_price) : [p.base_price];
  return {
    product: p,
    collection: all.collections.find((c) => c.id === p.collection_id) ?? null,
    variants,
    images,
    priceFrom: Math.min(...prices),
    hasMultiplePrices: new Set(prices).size > 1,
  };
}

export interface ProductFilter {
  collection?: string;
  category?: string;
  color?: string;
  material?: string;
  readiness?: "available" | "upcoming";
  min?: number; // TL
  max?: number; // TL
  sort?: "featured" | "newest" | "price_asc" | "price_desc";
  q?: string;
}

const normalize = (s: string) => s.toLocaleLowerCase("tr-TR");

export async function getProductCards(filter: ProductFilter = {}): Promise<ProductCardData[]> {
  const all = await getAllPublished();
  const categories = await getCategories();
  let cards = all.products.map((p) => toCard(p, all));

  if (filter.collection) cards = cards.filter((c) => c.collection?.slug === filter.collection);
  if (filter.category) {
    const cat = categories.find((c) => c.slug === filter.category);
    cards = cards.filter((c) => c.product.category_id === cat?.id);
  }
  if (filter.color) cards = cards.filter((c) => c.variants.some((v) => normalize(v.color_name) === normalize(filter.color!)));
  if (filter.material) cards = cards.filter((c) => normalize(c.product.material).includes(normalize(filter.material!)));
  if (filter.readiness === "available") cards = cards.filter((c) => c.product.readiness === "approved");
  if (filter.readiness === "upcoming") cards = cards.filter((c) => c.product.readiness !== "approved");
  if (filter.min !== undefined) cards = cards.filter((c) => c.priceFrom >= filter.min! * 100);
  if (filter.max !== undefined) cards = cards.filter((c) => c.priceFrom <= filter.max! * 100);
  if (filter.q) {
    const q = normalize(filter.q.trim());
    cards = cards.filter((c) =>
      [c.product.name, c.product.code, c.product.subtitle, c.product.material, c.collection?.name ?? "", ...c.variants.map((v) => v.color_name)]
        .some((f) => normalize(f).includes(q)),
    );
  }

  switch (filter.sort) {
    case "newest":
      cards.sort((a, b) => b.product.created_at.localeCompare(a.product.created_at) || b.product.sort - a.product.sort);
      break;
    case "price_asc":
      cards.sort((a, b) => a.priceFrom - b.priceFrom);
      break;
    case "price_desc":
      cards.sort((a, b) => b.priceFrom - a.priceFrom);
      break;
    default:
      cards.sort((a, b) => Number(b.product.featured) - Number(a.product.featured) || a.product.sort - b.product.sort);
  }
  return cards;
}

export async function getFilterOptions() {
  const all = await getAllPublished();
  const colors = [...new Map(all.variants.map((v) => [normalize(v.color_name), { name: v.color_name, hex: v.color_hex }])).values()];
  return { colors, materials: ["Döküm akrilik", "Füme", "Transparan"] };
}

export async function getProductBySlug(slug: string) {
  const all = await getAllPublished();
  const product = all.products.find((p) => p.slug === slug);
  if (!product) return null;
  const card = toCard(product, all);
  const images = all.images.filter((i) => i.product_id === product.id);
  const categories = await getCategories();
  return {
    ...card,
    allImages: images,
    category: categories.find((c) => c.id === product.category_id) ?? null,
  };
}

export async function getRelated(product: Product, limit = 3) {
  const cards = await getProductCards();
  return cards
    .filter((c) => c.product.id !== product.id)
    .sort((a, b) => Number(b.product.category_id === product.category_id) - Number(a.product.category_id === product.category_id))
    .slice(0, limit);
}

export async function getJournalPosts(): Promise<JournalPost[]> {
  const posts = await getStore().list("journal_posts", { eq: { status: "published" } });
  return posts.sort((a, b) => (b.published_at ?? "").localeCompare(a.published_at ?? ""));
}

export async function getJournalPost(slug: string) {
  return (await getJournalPosts()).find((p) => p.slug === slug) ?? null;
}

export async function getLegalDocs(): Promise<LegalDocument[]> {
  return getStore().list("legal_documents");
}

export async function getLegalDoc(slug: string) {
  return (await getLegalDocs()).find((d) => d.slug === slug) ?? null;
}

/** Sepet / ödeme için fiyat doğrulamada kullanılan ham veriler */
export async function getPricingCatalog() {
  const all = await getAllPublished();
  return { products: all.products, variants: all.variants, images: all.images };
}
