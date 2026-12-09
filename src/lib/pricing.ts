import type { Product, ProductVariant } from "@/lib/types";

/**
 * Sepet fiyatlama — saf fonksiyon. Sunucuda her ödeme öncesinde istemciden gelen sepet
 * BU fonksiyonla yeniden hesaplanır; istemcinin gönderdiği fiyatlara asla güvenilmez.
 */
export interface CartLineInput {
  productId: string;
  variantId: string | null;
  qty: number;
}

export interface PricedLine {
  product: Product;
  variant: ProductVariant | null;
  qty: number;
  unitPrice: number;
  lineTotal: number;
  leadTimeMaxDays: number;
}

export interface PricingSettings {
  shipping_fee: number;
  free_shipping_threshold: number | null;
}

export interface PricingResult {
  lines: PricedLine[];
  errors: { productId: string; reason: string }[];
  subtotal: number;
  shippingFee: number;
  discount: number;
  total: number;
  leadTimeMaxDays: number;
}

export const MAX_QTY_PER_LINE = 20;

export function isPurchasable(p: Product): boolean {
  return p.status === "published" && p.readiness === "approved";
}

export function variantPrice(p: Product, v: ProductVariant | null): number {
  return v?.price ?? p.base_price;
}

export function priceCart(
  input: CartLineInput[],
  products: Product[],
  variants: ProductVariant[],
  settings: PricingSettings,
): PricingResult {
  const errors: PricingResult["errors"] = [];
  const lines: PricedLine[] = [];
  const merged = new Map<string, CartLineInput>();

  for (const raw of input) {
    const qty = Math.floor(Number(raw.qty));
    if (!Number.isFinite(qty) || qty < 1) {
      errors.push({ productId: raw.productId, reason: "Geçersiz adet" });
      continue;
    }
    const key = `${raw.productId}::${raw.variantId ?? ""}`;
    const prev = merged.get(key);
    merged.set(key, { ...raw, qty: (prev?.qty ?? 0) + qty });
  }

  for (const item of merged.values()) {
    const product = products.find((p) => p.id === item.productId);
    if (!product) {
      errors.push({ productId: item.productId, reason: "Ürün bulunamadı" });
      continue;
    }
    if (!isPurchasable(product)) {
      errors.push({ productId: item.productId, reason: "Ürün şu anda satışa açık değil" });
      continue;
    }
    const productVariants = variants.filter((v) => v.product_id === product.id && v.status === "published");
    let variant: ProductVariant | null = null;
    if (item.variantId) {
      variant = productVariants.find((v) => v.id === item.variantId) ?? null;
      if (!variant) {
        errors.push({ productId: item.productId, reason: "Seçilen renk mevcut değil" });
        continue;
      }
    } else if (productVariants.length > 0) {
      errors.push({ productId: item.productId, reason: "Renk seçimi gerekli" });
      continue;
    }
    if (item.qty > MAX_QTY_PER_LINE) {
      errors.push({ productId: item.productId, reason: `En fazla ${MAX_QTY_PER_LINE} adet; daha fazlası için profesyonel talep formunu kullanın` });
      continue;
    }
    if (product.fulfillment === "in_stock" && item.qty > product.stock) {
      errors.push({ productId: item.productId, reason: "Yeterli stok yok" });
      continue;
    }
    const unitPrice = variantPrice(product, variant);
    lines.push({
      product,
      variant,
      qty: item.qty,
      unitPrice,
      lineTotal: unitPrice * item.qty,
      leadTimeMaxDays:
        product.fulfillment === "in_stock" ? 0 : variant?.lead_time_max_days ?? product.lead_time_max_days,
    });
  }

  const subtotal = lines.reduce((s, l) => s + l.lineTotal, 0);
  const freeShipping = settings.free_shipping_threshold !== null && subtotal >= settings.free_shipping_threshold;
  const shippingFee = lines.length === 0 || freeShipping ? 0 : settings.shipping_fee;
  const discount = 0; // İndirim kodu altyapısı henüz yok; gerçek olmayan indirim gösterilmez.
  return {
    lines,
    errors,
    subtotal,
    shippingFee,
    discount,
    total: subtotal + shippingFee - discount,
    leadTimeMaxDays: lines.reduce((m, l) => Math.max(m, l.leadTimeMaxDays), 0),
  };
}
