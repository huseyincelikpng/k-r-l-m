import { describe, expect, it } from "vitest";
import { priceCart, isPurchasable } from "@/lib/pricing";
import { seedProducts, seedVariants } from "@/lib/data/seed-catalog";

const settings = { shipping_fee: 15000, free_shipping_threshold: null };

describe("priceCart — sunucu tarafı fiyat doğrulama", () => {
  it("fiyatı istemciden değil katalogdan hesaplar", () => {
    const r = priceCart([{ productId: "prd-fold", variantId: "var-fold-amber", qty: 2 }], seedProducts, seedVariants, settings);
    expect(r.errors).toEqual([]);
    expect(r.lines[0].unitPrice).toBe(249000);
    expect(r.subtotal).toBe(498000);
    expect(r.shippingFee).toBe(15000);
    expect(r.total).toBe(513000);
  });

  it("varyant fiyatını uygular (VOID şeffaf)", () => {
    const r = priceCart([{ productId: "prd-void", variantId: "var-void-clear", qty: 1 }], seedProducts, seedVariants, settings);
    expect(r.lines[0].unitPrice).toBe(139000);
  });

  it("aynı ürün satırlarını birleştirir", () => {
    const r = priceCart(
      [
        { productId: "prd-orbit", variantId: "var-orbit-cobalt", qty: 1 },
        { productId: "prd-orbit", variantId: "var-orbit-cobalt", qty: 2 },
      ],
      seedProducts,
      seedVariants,
      settings,
    );
    expect(r.lines).toHaveLength(1);
    expect(r.lines[0].qty).toBe(3);
  });

  it("onaylanmamış (prototip/konsept) ürünleri satışa açmaz", () => {
    const r = priceCart([{ productId: "prd-monolith", variantId: "var-monolith-smoke", qty: 1 }], seedProducts, seedVariants, settings);
    expect(r.lines).toHaveLength(0);
    expect(r.errors[0].reason).toMatch(/satışa açık değil/);
    expect(isPurchasable(seedProducts.find((p) => p.id === "prd-spectrum")!)).toBe(false);
  });

  it("başka ürüne ait varyantı reddeder", () => {
    const r = priceCart([{ productId: "prd-fold", variantId: "var-void-clear", qty: 1 }], seedProducts, seedVariants, settings);
    expect(r.errors).toHaveLength(1);
  });

  it("geçersiz adetleri reddeder", () => {
    const r = priceCart([{ productId: "prd-fold", variantId: "var-fold-amber", qty: 0 }], seedProducts, seedVariants, settings);
    expect(r.errors).toHaveLength(1);
    const big = priceCart([{ productId: "prd-fold", variantId: "var-fold-amber", qty: 21 }], seedProducts, seedVariants, settings);
    expect(big.errors[0].reason).toMatch(/En fazla/);
  });

  it("boş sepette kargo ücreti almaz ve eşik üstünde kargo ücretsizdir", () => {
    expect(priceCart([], seedProducts, seedVariants, settings).total).toBe(0);
    const r = priceCart([{ productId: "prd-fold", variantId: "var-fold-amber", qty: 1 }], seedProducts, seedVariants, { shipping_fee: 15000, free_shipping_threshold: 200000 });
    expect(r.shippingFee).toBe(0);
  });

  it("en uzun üretim süresini döndürür", () => {
    const r = priceCart(
      [
        { productId: "prd-fold", variantId: "var-fold-amber", qty: 1 },
        { productId: "prd-orbit", variantId: "var-orbit-cobalt", qty: 1 },
      ],
      seedProducts,
      seedVariants,
      settings,
    );
    expect(r.leadTimeMaxDays).toBe(15);
  });
});
