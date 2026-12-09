import "server-only";
import { env } from "@/config/env";
import { manualProvider } from "./manual";
import { iyzicoProvider, iyzicoStatus } from "./iyzico";
import type { PaymentProvider } from "./types";

/**
 * Etkin ödeme sağlayıcısı. iyzico seçili olsa bile anahtarlar/izinler hazır değilse
 * otomatik olarak manuel akışa düşülür ve bu durum yönetici panelinde gösterilir.
 */
export function getPaymentProvider(): PaymentProvider {
  if (env.payment.provider === "iyzico" && iyzicoStatus().ready) return iyzicoProvider;
  return manualProvider;
}

export function paymentSetupStatus() {
  const iy = iyzicoStatus();
  return {
    configured: env.payment.provider,
    active: getPaymentProvider().id,
    iyzico: iy,
  };
}
