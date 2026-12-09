import { checkoutSchema } from "@/lib/validation";
import { fail, guard, handleError, json, zodFieldErrors } from "@/lib/server/api";
import { CheckoutError, createOrder } from "@/lib/orders/service";
import { clientIp, hashIp } from "@/lib/server/security";
import { getCurrentUser } from "@/lib/supabase/server";

export async function POST(req: Request) {
  const blocked = guard(req, "checkout", 6, 10 * 60_000);
  if (blocked) return blocked;
  try {
    const parsed = checkoutSchema.safeParse(await req.json().catch(() => ({})));
    if (!parsed.success) return fail("Lütfen işaretli alanları kontrol edin.", 422, zodFieldErrors(parsed.error));
    const ip = clientIp(req.headers);
    const user = await getCurrentUser().catch(() => null);
    const result = await createOrder(parsed.data, { ip, ipHash: hashIp(ip), userId: user?.id ?? null });
    const o = result.order;
    if (result.payment?.kind === "redirect") {
      return json({ ok: true, next: "redirect", url: result.payment.url, number: o.number });
    }
    return json({ ok: true, next: "success", number: o.number, emailStatus: "emailStatus" in result ? result.emailStatus : null });
  } catch (e) {
    if (e instanceof CheckoutError) return fail(e.message, e.status, { _code: e.code });
    return handleError("checkout", e);
  }
}
