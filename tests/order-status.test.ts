import { describe, expect, it } from "vitest";
import { allowedTransitions, canTransition, ORDER_FLOW } from "@/lib/orders/status";

describe("sipariş durum makinesi", () => {
  it("ana akış sırayla ilerler, adım atlamaz", () => {
    expect(allowedTransitions("received")).toContain("payment_verified");
    expect(allowedTransitions("received")).not.toContain("in_production");
    for (let i = 0; i < ORDER_FLOW.length - 1; i++) expect(allowedTransitions(ORDER_FLOW[i])).toContain(ORDER_FLOW[i + 1]);
  });

  it("ödeme doğrulanmadan 'ödendi' durumuna geçilemez", () => {
    expect(canTransition("received", "payment_verified", "awaiting_link").ok).toBe(false);
    expect(canTransition("received", "payment_verified", "paid").ok).toBe(true);
  });

  it("ödemesi doğrulanmamış sipariş üretime alınamaz", () => {
    expect(canTransition("payment_verified", "feasibility_checked", "pending").ok).toBe(false);
    expect(canTransition("payment_verified", "feasibility_checked", "paid").ok).toBe(true);
  });

  it("kargodan sonra iptal edilemez; iptal ve iade son durumlardır", () => {
    expect(allowedTransitions("shipped")).not.toContain("cancelled");
    expect(allowedTransitions("cancelled")).toEqual([]);
    expect(allowedTransitions("returned")).toEqual([]);
  });

  it("gecikme ve yeniden üretim üretim aşamasında mümkündür", () => {
    expect(allowedTransitions("in_production")).toEqual(expect.arrayContaining(["delayed", "remake"]));
    expect(allowedTransitions("delayed")).toContain("in_production");
    expect(allowedTransitions("received")).not.toContain("delayed");
  });

  it("teslimden sonra iade talebi ve hasar bildirimi açılabilir", () => {
    expect(allowedTransitions("delivered")).toEqual(expect.arrayContaining(["return_requested", "damaged"]));
  });
});
