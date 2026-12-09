import { vatPortion } from "@/lib/format";
import type { Order, OrderItem, Product, ProductCost } from "@/lib/types";

/**
 * Katkı kârı (contribution margin) hesabı — birim başına.
 * Katkı kârı = KDV hariç gelir − üretim − ambalaj − kargo − ödeme komisyonu − reklam − diğer değişken gider.
 * Bu, muhasebe anlamında NET KÂR DEĞİLDİR: sabit giderler (kira, maaş, yazılım), gelir/kurumlar vergisi,
 * amortisman vb. dahil değildir. Net kâr mali müşavir tarafından hesaplanmalıdır.
 */
export interface UnitEconomics {
  grossPrice: number;
  vat: number;
  netRevenue: number;
  production: number;
  packaging: number;
  shipping: number;
  commission: number;
  ads: number;
  other: number;
  contribution: number;
  marginPct: number;
  isEstimate: boolean;
}

export function unitEconomics(price: number, taxRate: number, cost: ProductCost | undefined): UnitEconomics {
  const vat = vatPortion(price, taxRate);
  const netRevenue = price - vat;
  const c = cost ?? { production_cost: 0, packaging_cost: 0, shipping_cost: 0, commission_rate: 0, ad_cost_per_unit: 0, other_cost: 0, is_estimate: true };
  const commission = Math.round((price * c.commission_rate) / 100);
  const contribution = netRevenue - c.production_cost - c.packaging_cost - c.shipping_cost - commission - c.ad_cost_per_unit - c.other_cost;
  return {
    grossPrice: price,
    vat,
    netRevenue,
    production: c.production_cost,
    packaging: c.packaging_cost,
    shipping: c.shipping_cost,
    commission,
    ads: c.ad_cost_per_unit,
    other: c.other_cost,
    contribution,
    marginPct: netRevenue > 0 ? Math.round((contribution / netRevenue) * 1000) / 10 : 0,
    isEstimate: !cost || cost.is_estimate,
  };
}

const IN_PRODUCTION = ["production_requested", "sent_to_workshop", "in_production", "received_from_workshop", "quality_control", "remake"];

export function dashboardMetrics(orders: Order[], items: OrderItem[], products: Product[], costs: ProductCost[], now = new Date()) {
  const paid = orders.filter((o) => o.payment_status === "paid" || o.payment_status === "partially_refunded");
  const delayed = orders.filter((o) => {
    if (o.status === "delayed") return true;
    if (["shipped", "delivered", "cancelled", "returned", "return_requested"].includes(o.status) || o.payment_status !== "paid") return false;
    const paidAt = o.status_history.find((h) => h.status === "payment_verified")?.at ?? o.created_at;
    const businessDaysElapsed = Math.floor(((now.getTime() - new Date(paidAt).getTime()) / 86_400_000) * (5 / 7));
    return businessDaysElapsed > o.lead_time_max_days;
  });
  let contribution = 0;
  for (const it of items) {
    const o = paid.find((x) => x.id === it.order_id);
    if (!o) continue;
    const p = products.find((x) => x.id === it.product_id);
    const ue = unitEconomics(it.unit_price, p?.tax_rate ?? 20, costs.find((c) => c.product_id === it.product_id));
    contribution += ue.contribution * it.qty;
  }
  const demand = new Map<string, { name: string; code: string; qty: number }>();
  for (const it of items) {
    const d = demand.get(it.product_id) ?? { name: it.name, code: it.code.split("-").slice(0, 2).join("-"), qty: 0 };
    d.qty += it.qty;
    demand.set(it.product_id, d);
  }
  return {
    totalOrders: orders.length,
    revenue: paid.reduce((s, o) => s + o.total, 0),
    inProduction: orders.filter((o) => IN_PRODUCTION.includes(o.status)).length,
    delayed: delayed.length,
    toShip: orders.filter((o) => o.status === "packaging").length,
    returns: orders.filter((o) => o.status === "return_requested" || o.status === "returned").length,
    awaitingPayment: orders.filter((o) => ["pending", "awaiting_link"].includes(o.payment_status) && o.status !== "cancelled").length,
    contribution,
    topProducts: [...demand.values()].sort((a, b) => b.qty - a.qty).slice(0, 5),
  };
}
