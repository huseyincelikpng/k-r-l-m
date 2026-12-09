import type { OrderStatus, PaymentStatus } from "@/lib/types";

/** Sipariş üzerine üretim akışı — ana sıra */
export const ORDER_FLOW: OrderStatus[] = [
  "received",
  "payment_verified",
  "feasibility_checked",
  "production_requested",
  "sent_to_workshop",
  "in_production",
  "received_from_workshop",
  "quality_control",
  "packaging",
  "shipped",
  "delivered",
];

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  received: "Sipariş alındı",
  payment_verified: "Ödeme doğrulandı",
  feasibility_checked: "Üretim uygunluğu kontrol edildi",
  production_requested: "Üretim talebi oluşturuldu",
  sent_to_workshop: "Atölyeye gönderildi",
  in_production: "Üretimde",
  received_from_workshop: "Atölyeden teslim alındı",
  quality_control: "Kalite kontrolünde",
  packaging: "Paketleniyor",
  shipped: "Kargoya verildi",
  delivered: "Teslim edildi",
  delayed: "Gecikme",
  remake: "Yeniden üretim",
  damaged: "Hasar bildirimi",
  cancelled: "İptal edildi",
  return_requested: "İade talebi",
  returned: "İade edildi",
};

/** Müşteriye gösterilen sade açıklamalar */
export const ORDER_STATUS_CUSTOMER_NOTE: Partial<Record<OrderStatus, string>> = {
  received: "Siparişiniz bize ulaştı. Ödeme doğrulandığında üretim planlamasına alınacak.",
  payment_verified: "Ödemeniz doğrulandı. Üretim planlaması yapılıyor.",
  in_production: "Objeniz atölyede üretiliyor.",
  quality_control: "Objeniz stüdyoda ölçü, yüzey ve kenar kontrolünden geçiyor.",
  shipped: "Siparişiniz kargoya verildi.",
  delayed: "Üretimde bir gecikme oluştu. Size ayrıca bilgi veriyoruz.",
  remake: "Objeniz kalite standardımızı karşılamadığı için yeniden üretiliyor.",
};

export const PAYMENT_STATUS_LABEL: Record<PaymentStatus, string> = {
  pending: "Ödeme bekleniyor",
  awaiting_link: "Ödeme bağlantısı iletilecek",
  paid: "Ödendi",
  failed: "Ödeme başarısız",
  cancelled: "İptal",
  refunded: "İade edildi",
  partially_refunded: "Kısmi iade",
};

const EXCEPTIONS: OrderStatus[] = ["delayed", "remake", "damaged", "cancelled", "return_requested", "returned"];

/**
 * Bir durumdan hangi durumlara geçilebilir?
 * - Ana akışta yalnızca bir sonraki adıma ilerlenir (atlama yok, geri dönüş yok).
 * - Ödeme doğrulanmadan (payment_verified) üretim adımlarına geçilemez.
 * - Gecikme/yeniden üretim/hasar durumlarından üretim akışına geri dönülebilir.
 */
export function allowedTransitions(current: OrderStatus): OrderStatus[] {
  const idx = ORDER_FLOW.indexOf(current);
  if (current === "cancelled" || current === "returned") return [];
  if (current === "return_requested") return ["returned", "delivered"];
  if (current === "delivered") return ["return_requested", "damaged"];
  if (current === "delayed") return ["in_production", "sent_to_workshop", "quality_control", "cancelled"];
  if (current === "remake") return ["in_production", "sent_to_workshop", "cancelled"];
  if (current === "damaged") return ["remake", "return_requested", "returned"];
  const next = idx >= 0 && idx < ORDER_FLOW.length - 1 ? [ORDER_FLOW[idx + 1]] : [];
  const extra: OrderStatus[] = [];
  if (idx >= ORDER_FLOW.indexOf("sent_to_workshop") && idx < ORDER_FLOW.indexOf("shipped")) {
    extra.push("delayed", "remake");
  }
  if (idx < ORDER_FLOW.indexOf("shipped")) extra.push("cancelled");
  if (current === "shipped") extra.push("damaged");
  return [...next, ...extra];
}

/** Ödeme doğrulaması gerektirmeden ilerleyebilen tek adım "received"dir. */
export function canTransition(current: OrderStatus, next: OrderStatus, paymentStatus: PaymentStatus): { ok: boolean; reason?: string } {
  if (!allowedTransitions(current).includes(next)) {
    return { ok: false, reason: `"${ORDER_STATUS_LABEL[current]}" durumundan "${ORDER_STATUS_LABEL[next]}" durumuna geçilemez.` };
  }
  if (next === "payment_verified" && paymentStatus !== "paid") {
    return { ok: false, reason: "Ödeme sağlayıcısından doğrulama alınmadan sipariş ödendi durumuna geçirilemez." };
  }
  const prodIdx = ORDER_FLOW.indexOf(next);
  if (prodIdx > ORDER_FLOW.indexOf("payment_verified") && paymentStatus !== "paid" && !EXCEPTIONS.includes(next)) {
    return { ok: false, reason: "Ödemesi doğrulanmamış sipariş üretime alınamaz." };
  }
  return { ok: true };
}

export function progressIndex(status: OrderStatus): number {
  return ORDER_FLOW.indexOf(status);
}
