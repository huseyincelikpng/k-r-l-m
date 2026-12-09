import type { PaymentProvider } from "./types";

/**
 * Manuel akış (varsayılan): sipariş alınır, ödeme durumu "awaiting_link" olur.
 * Stüdyo, iyzico panelinden oluşturduğu ödeme bağlantısını müşteriye iletir. Ödeme, iyzico panelinde
 * görüldükten sonra yönetici tarafından iyzico işlem referansı girilerek doğrulanır (bkz. admin → sipariş).
 */
export const manualProvider: PaymentProvider = {
  id: "manual",
  mode: "manual",
  async initiate() {
    return {
      kind: "manual",
      message: "Ödeme bağlantınız stüdyo tarafından iletilecektir. Ödeme doğrulanmadan üretime başlanmaz.",
    };
  },
};
