import "server-only";
import { createHmac, randomBytes } from "node:crypto";
import { env } from "@/config/env";
import type { Order, OrderItem } from "@/lib/types";
import type { PaymentContext, PaymentInitResult, PaymentProvider } from "./types";

/**
 * iyzico CheckoutForm adaptörü (ödeme sayfasına yönlendirme modeli).
 * - Kart bilgileri iyzico'nun barındırdığı sayfada alınır; bu sunucuya hiç ulaşmaz.
 * - Sandbox ve canlı ortam adresleri kesin olarak ayrıdır; canlı ortam ayrıca IYZICO_LIVE_ENABLED=true gerektirir.
 * - Siparişe "ödendi" durumu YALNIZCA callback sonrasında iyzico'dan sunucu-sunucu sorgusu (retrieve) ile
 *   doğrulanmış yanıt üzerine verilir; callback'te gelen veriye tek başına güvenilmez.
 *
 * ÖNEMLİ: Canlıya geçmeden önce güncel resmi dokümantasyonla (docs.iyzico.com) alan adları ve imza
 * yöntemi yeniden doğrulanmalı ve sandbox'ta uçtan uca test edilmelidir (docs/ODEME.md).
 */
const BASE = { sandbox: "https://sandbox-api.iyzipay.com", live: "https://api.iyzipay.com" } as const;
const INIT_PATH = "/payment/iyzipos/checkoutform/initialize/auth/ecom";
const DETAIL_PATH = "/payment/iyzipos/checkoutform/auth/ecom/detail";

export function iyzicoStatus(): { ready: boolean; reason?: string; mode: "sandbox" | "live" } {
  const c = env.payment.iyzico;
  if (!c.apiKey || !c.secretKey) return { ready: false, reason: "IYZICO_API_KEY / IYZICO_SECRET_KEY tanımlı değil", mode: c.mode };
  if (c.mode === "live" && !c.liveEnabled) return { ready: false, reason: "Canlı ortam IYZICO_LIVE_ENABLED=true olmadan kapalıdır", mode: c.mode };
  if (c.mode === "live" && env.demoMode) return { ready: false, reason: "DEMO_MODE açıkken canlı ödeme alınamaz", mode: c.mode };
  return { ready: true, mode: c.mode };
}

function authHeaders(path: string, body: string) {
  const { apiKey, secretKey } = env.payment.iyzico;
  const rnd = `${Date.now()}${randomBytes(4).toString("hex")}`;
  const signature = createHmac("sha256", secretKey).update(rnd + path + body).digest("hex");
  const auth = Buffer.from(`apiKey:${apiKey}&randomKey:${rnd}&signature:${signature}`).toString("base64");
  return { Authorization: `IYZWSv2 ${auth}`, "x-iyzi-rnd": rnd, "Content-Type": "application/json", Accept: "application/json" };
}

async function call<T>(path: string, payload: object): Promise<T> {
  const st = iyzicoStatus();
  if (!st.ready) throw new Error(`iyzico hazır değil: ${st.reason}`);
  const body = JSON.stringify(payload);
  const res = await fetch(`${BASE[st.mode]}${path}`, { method: "POST", headers: authHeaders(path, body), body, cache: "no-store" });
  return (await res.json()) as T;
}

const money = (kurus: number) => (kurus / 100).toFixed(2);
const splitName = (full: string) => {
  const parts = full.trim().split(/\s+/);
  return { name: parts.slice(0, -1).join(" ") || parts[0], surname: parts.length > 1 ? parts[parts.length - 1] : parts[0] };
};

export const iyzicoProvider: PaymentProvider = {
  id: "iyzico",
  get mode() {
    return env.payment.iyzico.mode;
  },
  async initiate(order: Order, items: OrderItem[], ctx: PaymentContext): Promise<PaymentInitResult> {
    const { name, surname } = splitName(order.customer_name);
    const addr = (a: Order["shipping_address"]) => ({
      contactName: a.full_name,
      city: a.city,
      country: "Turkey",
      address: [a.line1, a.line2, a.district].filter(Boolean).join(", "),
      zipCode: a.postal_code,
    });
    const basketItems = items.flatMap((i) =>
      Array.from({ length: i.qty }, (_, n) => ({
        id: `${i.code}-${n + 1}`,
        name: `${i.name} ${i.color}`.trim(),
        category1: "Dekoratif obje",
        itemType: "PHYSICAL",
        price: money(i.unit_price),
      })),
    );
    if (order.shipping_fee > 0) {
      basketItems.push({ id: "SHIPPING", name: "Kargo", category1: "Kargo", itemType: "PHYSICAL", price: money(order.shipping_fee) });
    }
    const identity = /^\d{11}$/.test(order.billing_address.tax_id ?? "") ? order.billing_address.tax_id! : "11111111111";
    const payload = {
      locale: "tr",
      conversationId: order.id,
      price: money(order.subtotal + order.shipping_fee),
      paidPrice: money(order.total),
      currency: "TRY",
      basketId: order.id,
      paymentGroup: "PRODUCT",
      callbackUrl: ctx.callbackUrl,
      enabledInstallments: [1],
      buyer: {
        id: order.user_id ?? order.customer_email,
        name,
        surname,
        gsmNumber: order.customer_phone,
        email: order.customer_email,
        identityNumber: identity,
        registrationAddress: addr(order.billing_address).address,
        ip: ctx.ip,
        city: order.billing_address.city,
        country: "Turkey",
        zipCode: order.billing_address.postal_code,
      },
      shippingAddress: addr(order.shipping_address),
      billingAddress: addr(order.billing_address),
      basketItems,
    };
    const res = await call<{ status: string; token?: string; paymentPageUrl?: string; errorMessage?: string }>(INIT_PATH, payload);
    if (res.status !== "success" || !res.token || !res.paymentPageUrl) {
      throw new Error(`iyzico initialize başarısız: ${res.errorMessage ?? "bilinmeyen hata"}`);
    }
    return { kind: "redirect", url: res.paymentPageUrl, token: res.token };
  },
};

export interface IyzicoRetrieve {
  status: string;
  paymentStatus?: string;
  paymentId?: string;
  paidPrice?: number;
  basketId?: string;
  conversationId?: string;
  fraudStatus?: number;
  currency?: string;
  errorMessage?: string;
  token?: string;
}

/** Callback'te gelen token ile ödemenin sonucunu iyzico'dan doğrudan sorgular. */
export async function retrieveCheckout(token: string): Promise<IyzicoRetrieve> {
  return call<IyzicoRetrieve>(DETAIL_PATH, { locale: "tr", token });
}

/** Saf doğrulama — test edilebilir. */
export function verifyRetrieve(r: IyzicoRetrieve, order: Pick<Order, "id" | "total">): { ok: boolean; reason?: string } {
  if (r.status !== "success") return { ok: false, reason: r.errorMessage ?? "Sorgu başarısız" };
  if (r.paymentStatus !== "SUCCESS") return { ok: false, reason: `Ödeme durumu: ${r.paymentStatus}` };
  if (r.basketId !== order.id) return { ok: false, reason: "Sepet kimliği eşleşmiyor" };
  if (r.currency && r.currency !== "TRY") return { ok: false, reason: "Para birimi eşleşmiyor" };
  if (typeof r.paidPrice !== "number" || Math.round(r.paidPrice * 100) !== order.total) return { ok: false, reason: "Ödenen tutar eşleşmiyor" };
  if (r.fraudStatus !== undefined && r.fraudStatus !== 1) return { ok: false, reason: "Ödeme dolandırıcılık incelemesinde" };
  if (!r.paymentId) return { ok: false, reason: "Ödeme kimliği yok" };
  return { ok: true };
}
