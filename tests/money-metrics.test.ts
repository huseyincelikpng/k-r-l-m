import { describe, expect, it } from "vitest";
import { parseTL } from "@/lib/money";
import { unitEconomics } from "@/lib/admin/metrics";
import { vatPortion, slugify, formatPrice } from "@/lib/format";

describe("para biçimleri", () => {
  it("TL girişlerini kuruşa çevirir", () => {
    expect(parseTL("2.490")).toBe(249000);
    expect(parseTL("2490,50")).toBe(249050);
    expect(parseTL("2490.5")).toBe(249050);
    expect(parseTL("1.490,00 TL")).toBe(149000);
    expect(parseTL("-5")).toBeNull();
    expect(parseTL("abc")).toBeNull();
  });
  it("fiyatı Türkçe biçimler", () => {
    expect(formatPrice(249000)).toBe("2.490 TL");
    expect(formatPrice(249050)).toBe("2.490,50 TL");
  });
  it("KDV dahil tutardan KDV payını hesaplar", () => expect(vatPortion(120000, 20)).toBe(20000));
  it("Türkçe karakterlerle slug üretir", () => expect(slugify("Işık ve Gölge Çalışması")).toBe("isik-ve-golge-calismasi"));
});

describe("katkı kârı", () => {
  it("net gelirden değişken giderleri düşer", () => {
    const u = unitEconomics(120000, 20, {
      id: "c", product_id: "p", production_cost: 30000, packaging_cost: 5000, shipping_cost: 10000,
      commission_rate: 3, ad_cost_per_unit: 5000, other_cost: 0, is_estimate: true, updated_at: "",
    });
    expect(u.netRevenue).toBe(100000);
    expect(u.commission).toBe(3600);
    expect(u.contribution).toBe(100000 - 30000 - 5000 - 10000 - 3600 - 5000);
    expect(u.isEstimate).toBe(true);
  });
  it("maliyet girilmemişse varsayım olarak işaretler", () => expect(unitEconomics(100000, 20, undefined).isEstimate).toBe(true));
});
