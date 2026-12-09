import { trackSchema } from "@/lib/validation";
import { fail, guard, handleError, json, zodFieldErrors } from "@/lib/server/api";
import { findOrderForCustomer } from "@/lib/orders/service";
import { ORDER_STATUS_LABEL, PAYMENT_STATUS_LABEL } from "@/lib/orders/status";

/** Misafir sipariş takibi: sipariş no + e-posta. Yalnızca müşteriye uygun alanlar döner. */
export async function POST(req: Request) {
  const blocked = guard(req, "track", 10, 10 * 60_000);
  if (blocked) return blocked;
  try {
    const parsed = trackSchema.safeParse(await req.json().catch(() => ({})));
    if (!parsed.success) return fail("Lütfen işaretli alanları kontrol edin.", 422, zodFieldErrors(parsed.error));
    const found = await findOrderForCustomer(parsed.data.number, parsed.data.email);
    if (!found) return fail("Bu bilgilerle eşleşen bir sipariş bulunamadı.", 404);
    const { order, items } = found;
    return json({
      number: order.number,
      created_at: order.created_at,
      status: order.status,
      status_label: ORDER_STATUS_LABEL[order.status],
      payment_status_label: PAYMENT_STATUS_LABEL[order.payment_status],
      history: order.status_history.map((h) => ({ status: h.status, label: ORDER_STATUS_LABEL[h.status], at: h.at })),
      carrier: order.carrier,
      tracking_code: order.tracking_code,
      total: order.total,
      is_test: order.is_test,
      lead_time_max_days: order.lead_time_max_days,
      items: items.map((i) => ({ name: i.name, code: i.code, color: i.color, qty: i.qty, line_total: i.line_total })),
    });
  } catch (e) {
    return handleError("track", e);
  }
}
