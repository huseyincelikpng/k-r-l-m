import { describe, expect, it } from "vitest";
import { checkoutSchema, tradeSchema, trackSchema } from "@/lib/validation";

const addr = { full_name: "Ada Yılmaz", phone: "+90 532 000 00 00", line1: "Örnek Mah. 1. Sok. No:1", district: "Muratpaşa", city: "Antalya", postal_code: "07100" };
const base = {
  email: "Ada@Example.com",
  lines: [{ productId: "prd-fold", variantId: "var-fold-amber", qty: 1 }],
  shipping: addr,
  billingSame: true,
  note: "",
  acceptPreInfo: true,
  acceptContract: true,
  acceptKvkk: true,
  marketing: false,
  idempotencyKey: "4b0f0c3e-8d5b-4c1e-9a55-2f5d3c1b9a10",
  expectedTotal: 264000,
};

describe("ödeme formu doğrulaması", () => {
  it("geçerli girdiyi kabul eder ve e-postayı normalize eder", () => {
    const r = checkoutSchema.safeParse(base);
    expect(r.success).toBe(true);
    if (r.success) expect(r.data.email).toBe("ada@example.com");
  });
  it("sözleşme onayı olmadan reddeder", () => expect(checkoutSchema.safeParse({ ...base, acceptContract: false }).success).toBe(false));
  it("pazarlama izni sipariş şartı değildir", () => expect(checkoutSchema.safeParse({ ...base, marketing: false }).success).toBe(true));
  it("fatura adresi farklıysa zorunludur", () => expect(checkoutSchema.safeParse({ ...base, billingSame: false }).success).toBe(false));
  it("hatalı posta kodunu reddeder", () => expect(checkoutSchema.safeParse({ ...base, shipping: { ...addr, postal_code: "7100" } }).success).toBe(false));
  it("boş sepeti reddeder", () => expect(checkoutSchema.safeParse({ ...base, lines: [] }).success).toBe(false));
});

describe("diğer formlar", () => {
  it("profesyonel talepte KVKK onayı zorunlu", () => {
    expect(tradeSchema.safeParse({ name: "A", email: "a@b.co", project_type: "Otel", message: "x", kvkk: false }).success).toBe(false);
    expect(tradeSchema.safeParse({ name: "A", email: "a@b.co", project_type: "Otel", message: "x", kvkk: true }).success).toBe(true);
  });
  it("sipariş numarası biçimini doğrular", () => {
    expect(trackSchema.safeParse({ number: "krl-2026-000001", email: "a@b.co" }).success).toBe(true);
    expect(trackSchema.safeParse({ number: "1 OR 1=1", email: "a@b.co" }).success).toBe(false);
  });
});
