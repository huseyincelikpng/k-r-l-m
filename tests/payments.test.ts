import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { verifyRetrieve } from "@/lib/payments/iyzico";

const order = { id: "ord-1", total: 513000 };
const ok = { status: "success", paymentStatus: "SUCCESS", basketId: "ord-1", paidPrice: 5130, paymentId: "123", fraudStatus: 1, currency: "TRY" };

describe("iyzico ödeme doğrulaması", () => {
  it("geçerli yanıtı kabul eder", () => expect(verifyRetrieve(ok, order).ok).toBe(true));
  it("başarısız ödeme durumunu reddeder", () => expect(verifyRetrieve({ ...ok, paymentStatus: "FAILURE" }, order).ok).toBe(false));
  it("farklı siparişe ait yanıtı reddeder", () => expect(verifyRetrieve({ ...ok, basketId: "ord-2" }, order).ok).toBe(false));
  it("tutar uyuşmazlığını reddeder", () => expect(verifyRetrieve({ ...ok, paidPrice: 1 }, order).ok).toBe(false));
  it("dolandırıcılık incelemesindeki ödemeyi reddeder", () => expect(verifyRetrieve({ ...ok, fraudStatus: 0 }, order).ok).toBe(false));
  it("API hatasını reddeder", () => expect(verifyRetrieve({ status: "failure", errorMessage: "x" }, order).ok).toBe(false));
});
