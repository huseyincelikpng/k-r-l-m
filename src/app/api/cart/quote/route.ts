import { getContent, getPricingCatalog } from "@/lib/catalog";
import { priceCart } from "@/lib/pricing";
import { cartLinesSchema } from "@/lib/validation";
import { fail, guard, handleError, json } from "@/lib/server/api";

/** Sepet fiyat teklifi — fiyatlar her zaman sunucudaki katalogdan hesaplanır. */
export async function POST(req: Request) {
  const blocked = guard(req, "quote", 60);
  if (blocked) return blocked;
  try {
    const body = await req.json().catch(() => null);
    const parsed = cartLinesSchema.safeParse(body?.lines);
    if (!parsed.success) return fail("Geçersiz sepet");
    const [{ products, variants }, content] = await Promise.all([getPricingCatalog(), getContent()]);
    const r = priceCart(parsed.data, products, variants, content.commerce);
    return json({
      lines: r.lines.map((l) => ({
        productId: l.product.id,
        variantId: l.variant?.id ?? null,
        qty: l.qty,
        unitPrice: l.unitPrice,
        lineTotal: l.lineTotal,
        leadTimeMaxDays: l.leadTimeMaxDays,
      })),
      errors: r.errors,
      subtotal: r.subtotal,
      shippingFee: r.shippingFee,
      discount: r.discount,
      total: r.total,
      leadTimeMaxDays: r.leadTimeMaxDays,
    });
  } catch (e) {
    return handleError("quote", e);
  }
}
