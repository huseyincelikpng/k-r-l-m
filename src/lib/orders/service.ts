import "server-only";
import { env, hasWritableBackend } from "@/config/env";
import { brand } from "@/config/brand";
import { BackendUnavailableError, getStore, newId, nowIso } from "@/lib/data/store";
import { getContent, getPricingCatalog } from "@/lib/catalog";
import { priceCart } from "@/lib/pricing";
import { getPaymentProvider } from "@/lib/payments";
import { notifyOrderReceived, notifyStatusChanged } from "@/lib/notify";
import { canTransition } from "./status";
import { LEGAL_REQUIRED_FOR_CHECKOUT } from "@/lib/data/seed-editorial";
import type { CheckoutInput } from "@/lib/validation";
import type { Address, Order, OrderItem, OrderStatus, ProductionOrder } from "@/lib/types";

export class CheckoutError extends Error {
  constructor(message: string, public status = 400, public code = "invalid") {
    super(message);
  }
}

export async function audit(actor: string, action: string, entity: string, entityId: string | null, data: Record<string, unknown> = {}) {
  const store = getStore();
  if (!store.writable) return;
  await store.insert("audit_logs", { id: newId(), actor, action, entity, entity_id: entityId, data, created_at: nowIso() });
}

/**
 * Sipariş oluşturma — tüm fiyatlar sunucuda yeniden hesaplanır, mükerrer gönderim
 * idempotency anahtarıyla engellenir, yasal belge sürümleri siparişe kaydedilir.
 */
export async function createOrder(input: CheckoutInput, ctx: { ip: string; ipHash: string; userId: string | null }) {
  if (!hasWritableBackend()) throw new BackendUnavailableError("Sipariş sistemi henüz güvenli bir veritabanına bağlı değil.");
  const store = getStore();

  const existing = await store.findOne("orders", { idempotency_key: input.idempotencyKey });
  if (existing) return { order: existing, payment: null, duplicate: true as const };

  const [{ products, variants }, content] = await Promise.all([getPricingCatalog(), getContent()]);
  const priced = priceCart(input.lines, products, variants, content.commerce);
  if (priced.errors.length) throw new CheckoutError(priced.errors.map((e) => e.reason).join(" · "), 409, "cart_invalid");
  if (priced.lines.length === 0) throw new CheckoutError("Çantanız boş.", 400);
  if (priced.total !== input.expectedTotal) {
    throw new CheckoutError("Fiyatlar güncellendi. Lütfen yeni toplamı kontrol edip siparişi tekrar onaylayın.", 409, "price_changed");
  }

  const legalDocs = await store.list("legal_documents");
  const legal_versions: Record<string, string> = {};
  for (const slug of [...LEGAL_REQUIRED_FOR_CHECKOUT, "kvkk-aydinlatma-metni"]) {
    legal_versions[slug] = legalDocs.find((d) => d.slug === slug)?.version ?? "bilinmiyor";
  }

  const shipping: Address = { ...input.shipping, country: "TR" };
  const billing: Address = input.billingSame ? shipping : { ...(input.billing as Address), country: "TR" };
  const now = nowIso();
  const id = newId();
  const order: Order = {
    id,
    number: await store.nextNumber("order", brand.orderPrefix),
    user_id: ctx.userId,
    status: "received",
    payment_status: "pending",
    payment_provider: getPaymentProvider().id,
    customer_email: input.email,
    customer_name: shipping.full_name,
    customer_phone: shipping.phone,
    shipping_address: shipping,
    billing_address: billing,
    note: input.note,
    subtotal: priced.subtotal,
    shipping_fee: priced.shippingFee,
    discount: priced.discount,
    discount_label: null,
    total: priced.total,
    currency: "TRY",
    lead_time_max_days: priced.leadTimeMaxDays,
    legal_versions,
    marketing_opt_in: input.marketing,
    is_test: env.demoMode || priced.lines.some((l) => l.product.is_demo),
    idempotency_key: input.idempotencyKey,
    status_history: [{ status: "received", at: now, by: "customer" }],
    admin_note: "",
    carrier: null,
    tracking_code: null,
    created_at: now,
    updated_at: now,
  };
  await store.insert("orders", order);

  const items: OrderItem[] = priced.lines.map((l) => ({
    id: newId(),
    order_id: id,
    product_id: l.product.id,
    variant_id: l.variant?.id ?? null,
    code: l.variant?.sku ?? l.product.code,
    name: l.product.name,
    color: l.variant?.color_name ?? "",
    qty: l.qty,
    unit_price: l.unitPrice,
    line_total: l.lineTotal,
    lead_time_max_days: l.leadTimeMaxDays,
  }));
  for (const item of items) await store.insert("order_items", item);

  const consents = [
    { kind: "pre_information" as const, version: legal_versions["on-bilgilendirme-formu"], granted: true },
    { kind: "distance_sales" as const, version: legal_versions["mesafeli-satis-sozlesmesi"], granted: true },
    { kind: "kvkk" as const, version: legal_versions["kvkk-aydinlatma-metni"], granted: true },
    { kind: "marketing" as const, version: content.newsletter.consent_version, granted: input.marketing },
  ];
  for (const c of consents) {
    await store.insert("consent_records", {
      id: newId(),
      email: input.email,
      order_id: id,
      kind: c.kind,
      document_version: c.version,
      granted: c.granted,
      source: `checkout:${ctx.ipHash}`,
      created_at: now,
    });
  }

  // Ödeme başlatma
  const provider = getPaymentProvider();
  let payment;
  try {
    payment = await provider.initiate(order, items, { ip: ctx.ip, callbackUrl: `${env.siteUrl}/api/payments/iyzico/callback` });
  } catch (e) {
    await store.update("orders", id, { payment_status: "failed", updated_at: nowIso() });
    await audit("system", "payment.init_failed", "order", id, { error: (e as Error).message });
    throw new CheckoutError("Ödeme sayfası şu anda açılamadı. Siparişiniz kaydedildi; stüdyo sizinle iletişime geçecek.", 502, "payment_init");
  }

  if (payment.kind === "manual") {
    order.payment_status = "awaiting_link";
  } else {
    await store.insert("payments", {
      id: newId(),
      order_id: id,
      provider: "iyzico",
      mode: provider.mode,
      status: "initiated",
      amount: order.total,
      provider_ref: `token:${payment.token}`,
      verified_by: null,
      raw: {},
      created_at: nowIso(),
    });
  }
  await store.update("orders", id, { payment_status: order.payment_status, updated_at: nowIso() });
  await audit("customer", "order.created", "order", id, { number: order.number, total: order.total, is_test: order.is_test });

  const notified = await notifyOrderReceived(order, items).catch(() => null);
  return { order, payment, duplicate: false as const, emailStatus: notified?.customer.status ?? "failed" };
}

export async function findOrderForCustomer(number: string, email: string) {
  const order = await getStore().findOne("orders", { number });
  // Zamanlama farkı sızdırmamak için e-posta karşılaştırması sonradan ve sabit mesajla yapılır
  if (!order || order.customer_email.toLowerCase() !== email.toLowerCase()) return null;
  const items = await getStore().list("order_items", { eq: { order_id: order.id } });
  return { order, items };
}

/** Yönetici: sipariş durumunu iş kurallarına göre günceller. */
export async function updateOrderStatus(orderId: string, next: OrderStatus, actor: string, note?: string) {
  const store = getStore();
  const order = await store.get("orders", orderId);
  if (!order) throw new Error("Sipariş bulunamadı");
  const check = canTransition(order.status, next, order.payment_status);
  if (!check.ok) throw new CheckoutError(check.reason!, 409);
  const history = [...order.status_history, { status: next, at: nowIso(), note, by: actor }];
  const updated = await store.update("orders", orderId, { status: next, status_history: history, updated_at: nowIso() });
  await audit(actor, "order.status", "order", orderId, { from: order.status, to: next, note: note ?? null });
  if (next === "in_production" || next === "sent_to_workshop") {
    await syncProductionOrders(orderId, next === "in_production" ? "in_production" : "sent");
  }
  const email = await notifyStatusChanged(updated).catch(() => null);
  return { order: updated, emailStatus: email?.status ?? "failed" };
}

/**
 * Ödeme doğrulandı olarak işaretle. Yalnızca:
 *  - iyzico callback'inde sunucu-sunucu sorgusuyla doğrulanan ödemeler, veya
 *  - yöneticinin iyzico panelinde gördüğü işlem referansını girerek onayladığı manuel ödemeler.
 * Aynı referans ikinci kez işlenmez (mükerrer bildirim koruması).
 */
export async function markPaid(
  orderId: string,
  opts: { provider: "iyzico" | "manual"; ref: string; amount: number; actor: string; raw?: Record<string, unknown>; mode: "sandbox" | "live" | "manual" },
) {
  const store = getStore();
  const order = await store.get("orders", orderId);
  if (!order) throw new Error("Sipariş bulunamadı");
  const dup = await store.findOne("payments", { provider_ref: opts.ref });
  if (dup && dup.status === "success") return { order, duplicate: true };
  if (order.payment_status === "paid") return { order, duplicate: true };
  if (opts.amount !== order.total) throw new CheckoutError("Ödeme tutarı sipariş toplamıyla eşleşmiyor.", 409);

  await store.insert("payments", {
    id: newId(),
    order_id: orderId,
    provider: opts.provider,
    mode: opts.mode,
    status: "success",
    amount: opts.amount,
    provider_ref: opts.ref,
    verified_by: opts.actor,
    raw: opts.raw ?? {},
    created_at: nowIso(),
  });
  const history = [...order.status_history];
  let status = order.status;
  if (order.status === "received") {
    status = "payment_verified";
    history.push({ status, at: nowIso(), by: opts.actor, note: `${opts.provider} ref ${opts.ref}` });
  }
  const updated = await store.update("orders", orderId, { payment_status: "paid", status, status_history: history, updated_at: nowIso() });
  await audit(opts.actor, "payment.verified", "order", orderId, { provider: opts.provider, ref: opts.ref, amount: opts.amount });
  if (status !== order.status) await notifyStatusChanged(updated).catch(() => null);
  return { order: updated, duplicate: false };
}

export async function markPaymentFailed(orderId: string, reason: string, raw: Record<string, unknown> = {}) {
  const store = getStore();
  const order = await store.get("orders", orderId);
  if (!order || order.payment_status === "paid") return;
  await store.update("orders", orderId, { payment_status: "failed", updated_at: nowIso() });
  await audit("system", "payment.failed", "order", orderId, { reason, raw });
}

/** Sipariş kalemleri için üretim emirleri oluşturur (yoksa). */
export async function createProductionOrdersForOrder(orderId: string, actor: string) {
  const store = getStore();
  const order = await store.get("orders", orderId);
  if (!order) throw new Error("Sipariş bulunamadı");
  if (order.payment_status !== "paid") throw new CheckoutError("Ödemesi doğrulanmamış sipariş için üretim emri oluşturulamaz.", 409);
  const [items, existing, suppliers, supplierProducts, costs, products] = await Promise.all([
    store.list("order_items", { eq: { order_id: orderId } }),
    store.list("production_orders", { eq: { order_id: orderId } }),
    store.list("suppliers", { eq: { active: true } }),
    store.list("supplier_products"),
    store.list("product_costs"),
    store.list("products"),
  ]);
  const created: ProductionOrder[] = [];
  for (const item of items) {
    if (existing.some((p) => p.order_item_id === item.id)) continue;
    const product = products.find((p) => p.id === item.product_id);
    const sp = supplierProducts.find((s) => s.product_id === item.product_id);
    const supplierId = sp?.supplier_id ?? suppliers[0]?.id ?? null;
    const unitCost = sp?.unit_cost ?? costs.find((c) => c.product_id === item.product_id)?.production_cost ?? 0;
    const due = new Date();
    due.setDate(due.getDate() + Math.ceil((item.lead_time_max_days || 10) * 1.4) - 3);
    const po: ProductionOrder = {
      id: newId(),
      number: await store.nextNumber("production", brand.productionPrefix),
      order_id: orderId,
      order_item_id: item.id,
      supplier_id: supplierId,
      product_id: item.product_id,
      product_code: item.code,
      qty: item.qty,
      color: item.color,
      thickness_mm: product ? Number(/(\d+)\s*mm/.exec(product.material)?.[1] ?? 0) || null : null,
      dimensions: product ? `${product.dimensions.width_mm} × ${product.dimensions.height_mm} × ${product.dimensions.depth_mm} mm` : "",
      cut_file_id: (await store.list("production_files", { eq: { product_id: item.product_id, kind: "cut" }, limit: 1 }))[0]?.id ?? null,
      bending_instructions: product?.production_method.includes("ısıl") ? "Isıl şekillendirme: kalıp ve sıcaklık bilgisi üretim dosyasında." : "",
      assembly_instructions: "",
      finish: product?.finish ?? "",
      qc_criteria: "Ölçü toleransı ±1 mm · yüzeyde çizik, kabarcık ve çatlak yok · kenarlar parlatılmış ve keskin değil · renk numuneyle uyumlu",
      due_date: due.toISOString().slice(0, 10),
      supplier_cost: unitCost * item.qty,
      status: "draft",
      notes: order.is_test ? "TEST SİPARİŞİ — atölyeye gönderilmemelidir." : "",
      created_at: nowIso(),
    };
    await store.insert("production_orders", po);
    created.push(po);
  }
  if (created.length) await audit(actor, "production.created", "order", orderId, { count: created.length });
  return created;
}

async function syncProductionOrders(orderId: string, status: ProductionOrder["status"]) {
  const store = getStore();
  const pos = await store.list("production_orders", { eq: { order_id: orderId } });
  for (const po of pos) if (po.status === "draft" || po.status === "sent") await store.update("production_orders", po.id, { status });
}
