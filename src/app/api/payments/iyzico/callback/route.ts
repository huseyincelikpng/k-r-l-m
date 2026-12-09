import { NextResponse } from "next/server";
import { env } from "@/config/env";
import { getStore } from "@/lib/data/store";
import { retrieveCheckout, verifyRetrieve, iyzicoStatus } from "@/lib/payments/iyzico";
import { markPaid, markPaymentFailed } from "@/lib/orders/service";
import { logError, rateLimit, clientIp } from "@/lib/server/security";

/**
 * iyzico CheckoutForm dönüş adresi. iyzico, ödeme sonrası tarayıcıyı bu adrese token ile POST eder.
 * Token'a tek başına güvenilmez: sonuç iyzico API'sinden sunucu-sunucu sorgulanır ve
 * sepet kimliği / tutar / durum doğrulanır. Aynı ödeme ikinci kez işlenmez.
 */
export async function POST(req: Request) {
  const fallback = NextResponse.redirect(`${env.siteUrl}/siparis/hata`, 303);
  if (!rateLimit(`iyzico-cb:${clientIp(req.headers)}`, 30, 60_000).ok) return fallback;
  if (!iyzicoStatus().ready) return fallback;
  let token = "";
  try {
    const form = await req.formData();
    token = String(form.get("token") ?? "");
    if (!/^[A-Za-z0-9-]{10,100}$/.test(token)) return fallback;

    const r = await retrieveCheckout(token);
    const orderId = r.basketId ?? r.conversationId ?? "";
    const order = orderId ? await getStore().get("orders", orderId) : null;
    if (!order) {
      logError("iyzico-callback", "Sipariş bulunamadı", { token_prefix: token.slice(0, 6) });
      return fallback;
    }
    const v = verifyRetrieve(r, order);
    if (!v.ok) {
      await markPaymentFailed(order.id, v.reason ?? "doğrulanamadı", { paymentStatus: r.paymentStatus ?? null });
      return NextResponse.redirect(`${env.siteUrl}/siparis/hata?no=${encodeURIComponent(order.number)}`, 303);
    }
    await markPaid(order.id, {
      provider: "iyzico",
      ref: `iyzico:${r.paymentId}`,
      amount: Math.round((r.paidPrice ?? 0) * 100),
      actor: "iyzico",
      mode: env.payment.iyzico.mode,
      raw: { paymentId: r.paymentId, fraudStatus: r.fraudStatus ?? null },
    });
    return NextResponse.redirect(`${env.siteUrl}/siparis/basarili?no=${encodeURIComponent(order.number)}&odeme=1`, 303);
  } catch (e) {
    logError("iyzico-callback", e, { token_prefix: token.slice(0, 6) });
    return fallback;
  }
}
