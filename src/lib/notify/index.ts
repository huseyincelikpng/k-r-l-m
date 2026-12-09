import "server-only";
import { env } from "@/config/env";
import { brand } from "@/config/brand";
import { getStore, newId, nowIso } from "@/lib/data/store";
import { formatPrice } from "@/lib/format";
import { ORDER_STATUS_CUSTOMER_NOTE, ORDER_STATUS_LABEL } from "@/lib/orders/status";
import type { Order, OrderItem } from "@/lib/types";

/**
 * E-posta bildirim altyapısı.
 * EMAIL_PROVIDER=none iken e-posta GÖNDERİLMEZ; sonuç "not_configured" olarak kaydedilir ve
 * hiçbir ekranda "gönderildi" denmez. Sağlayıcı bağlandığında (Resend) gerçek gönderim yapılır.
 */
export type SendResult = { status: "sent" | "not_configured" | "failed"; id?: string; error?: string };

export function isEmailConfigured() {
  return env.email.provider === "resend" && !!env.email.resendApiKey && !!env.email.from;
}

async function send(to: string, subject: string, text: string, template: string, entityId: string | null): Promise<SendResult> {
  let result: SendResult;
  if (!isEmailConfigured()) {
    result = { status: "not_configured" };
  } else {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${env.email.resendApiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({ from: env.email.from, to: [to], subject, text }),
      });
      const body = (await res.json().catch(() => ({}))) as { id?: string; message?: string };
      result = res.ok ? { status: "sent", id: body.id } : { status: "failed", error: body.message ?? `HTTP ${res.status}` };
    } catch (e) {
      result = { status: "failed", error: (e as Error).message };
    }
  }
  try {
    const store = getStore();
    if (store.writable) {
      await store.insert("audit_logs", {
        id: newId(),
        actor: "system",
        action: `email.${template}`,
        entity: "notification",
        entity_id: entityId,
        data: { status: result.status, error: result.error ?? null, provider_id: result.id ?? null },
        created_at: nowIso(),
      });
    }
  } catch {
    /* kayıt hatası bildirimi engellemez */
  }
  return result;
}

const sig = `\n\n${brand.fullName}\n${brand.location}\n${env.siteUrl}`;

export async function notifyOrderReceived(order: Order, items: OrderItem[]) {
  const lines = items.map((i) => `- ${i.name} (${i.code}, ${i.color}) × ${i.qty} — ${formatPrice(i.line_total)}`).join("\n");
  const payment =
    order.payment_status === "awaiting_link"
      ? "Ödeme bağlantınız stüdyo tarafından kısa süre içinde e-posta ile iletilecektir. Ödeme doğrulandığında üretim planlamasına başlanır."
      : "Ödemeniz doğrulandığında üretim planlamasına başlanır.";
  const text = `Merhaba ${order.customer_name},\n\n${order.number} numaralı siparişinizi aldık.\n\n${lines}\n\nKargo: ${formatPrice(order.shipping_fee)}\nToplam (KDV dahil): ${formatPrice(order.total)}\n\n${payment}\n\nSiparişinizi ${env.siteUrl}/siparis-takibi adresinden takip edebilirsiniz.${order.is_test ? "\n\n[TEST SİPARİŞİ — gerçek satış değildir]" : ""}${sig}`;
  const customer = await send(order.customer_email, `Siparişiniz alındı — ${order.number}`, text, "order_received", order.id);
  let studio: SendResult = { status: "not_configured" };
  if (env.email.studioNotify) {
    studio = await send(env.email.studioNotify, `Yeni sipariş ${order.number}${order.is_test ? " [TEST]" : ""}`, `Yeni sipariş: ${order.number}\nToplam: ${formatPrice(order.total)}\nYönetim: ${env.siteUrl}/admin/siparisler/${order.id}`, "studio_new_order", order.id);
  }
  return { customer, studio };
}

export async function notifyStatusChanged(order: Order) {
  const label = ORDER_STATUS_LABEL[order.status];
  const note = ORDER_STATUS_CUSTOMER_NOTE[order.status] ?? "";
  const tracking = order.status === "shipped" && order.tracking_code ? `\nKargo: ${order.carrier ?? ""} — takip no: ${order.tracking_code}` : "";
  const text = `Merhaba ${order.customer_name},\n\n${order.number} numaralı siparişinizin durumu güncellendi: ${label}.\n${note}${tracking}\n\nDetaylar: ${env.siteUrl}/siparis-takibi${sig}`;
  return send(order.customer_email, `Sipariş durumu: ${label} — ${order.number}`, text, "order_status", order.id);
}

export async function notifyStudio(subject: string, text: string, entityId: string | null) {
  if (!env.email.studioNotify) return { status: "not_configured" } as SendResult;
  return send(env.email.studioNotify, subject, text, "studio_request", entityId);
}
