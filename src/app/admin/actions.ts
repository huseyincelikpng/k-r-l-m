"use server";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { env, isSupabaseConfigured } from "@/config/env";
import { checkDevPassword, DEV_COOKIE, makeDevToken, requireAdmin } from "@/lib/auth/admin";
import { getUserClient, getServiceClient } from "@/lib/supabase/server";
import { getStore, newId, nowIso } from "@/lib/data/store";
import { audit, createProductionOrdersForOrder, markPaid, updateOrderStatus, CheckoutError } from "@/lib/orders/service";
import { mergeContent } from "@/lib/content";
import { parseTL } from "@/lib/money";
import { slugify } from "@/lib/format";
import { clientIp, rateLimit } from "@/lib/server/security";
import { saveUpload, UploadError } from "@/lib/server/files";
import type { OrderStatus, Product, ProductCost, ProductImage, ProductVariant, ProductionOrder, Supplier } from "@/lib/types";

/* ── yardımcılar ───────────────────────────────────────────── */
const s = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const n = (fd: FormData, k: string, def = 0) => {
  const v = Number(String(fd.get(k) ?? "").replace(",", "."));
  return Number.isFinite(v) ? v : def;
};
const b = (fd: FormData, k: string) => fd.get(k) === "on" || fd.get(k) === "true";

async function run(path: string, fn: () => Promise<string>) {
  let msg = "";
  let err = "";
  try {
    msg = await fn();
  } catch (e) {
    err = e instanceof CheckoutError || e instanceof UploadError || e instanceof ActionError ? e.message : "İşlem başarısız oldu.";
    if (!(e instanceof CheckoutError || e instanceof UploadError || e instanceof ActionError)) console.error("[admin]", (e as Error).message);
  }
  revalidatePath("/", "layout");
  redirect(`${path}${path.includes("?") ? "&" : "?"}${err ? `err=${encodeURIComponent(err)}` : `ok=${encodeURIComponent(msg)}`}`);
}

class ActionError extends Error {}

/* ── oturum ────────────────────────────────────────────────── */
export async function adminLogin(_: unknown, fd: FormData): Promise<{ error: string } | null> {
  const h = await headers();
  if (!rateLimit(`admin-login:${clientIp(h)}`, 5, 15 * 60_000).ok) return { error: "Çok fazla deneme. 15 dakika sonra tekrar deneyin." };
  const email = s(fd, "email").toLowerCase();
  const password = String(fd.get("password") ?? "");
  if (isSupabaseConfigured()) {
    const client = await getUserClient();
    const { data, error } = await client!.auth.signInWithPassword({ email, password });
    if (error || !data.user) return { error: "E-posta veya parola hatalı." };
    const { data: profile } = await getServiceClient().from("profiles").select("role").eq("id", data.user.id).maybeSingle();
    if (profile?.role !== "admin") {
      await client!.auth.signOut();
      return { error: "Bu hesabın yönetici yetkisi yok." };
    }
    await audit(email, "admin.login", "session", data.user.id);
  } else {
    if (!checkDevPassword(password)) return { error: "Parola hatalı veya yerel giriş devre dışı." };
    (await cookies()).set(DEV_COOKIE, makeDevToken(), { httpOnly: true, sameSite: "strict", secure: env.isProduction, path: "/", maxAge: 8 * 3600 });
    await audit("yerel-gelistirici", "admin.login", "session", null);
  }
  redirect("/admin");
}

export async function adminLogout() {
  (await cookies()).delete(DEV_COOKIE);
  if (isSupabaseConfigured()) await (await getUserClient())?.auth.signOut();
  redirect("/admin/giris");
}

/* ── siparişler ────────────────────────────────────────────── */
export async function orderSetStatus(fd: FormData) {
  const a = await requireAdmin();
  const id = s(fd, "id");
  await run(`/admin/siparisler/${id}`, async () => {
    const r = await updateOrderStatus(id, s(fd, "status") as OrderStatus, a.email, s(fd, "note") || undefined);
    return `Durum güncellendi. Müşteri e-postası: ${r.emailStatus === "sent" ? "gönderildi" : r.emailStatus === "not_configured" ? "gönderilmedi (e-posta servisi bağlı değil)" : "gönderilemedi"}.`;
  });
}

export async function orderVerifyPayment(fd: FormData) {
  const a = await requireAdmin();
  const id = s(fd, "id");
  await run(`/admin/siparisler/${id}`, async () => {
    const ref = s(fd, "ref");
    if (!/^[A-Za-z0-9-_.:/]{4,80}$/.test(ref)) throw new ActionError("Ödeme kuruluşundaki işlem referans numarasını girin.");
    if (!b(fd, "confirm")) throw new ActionError("Ödemeyi ödeme kuruluşu panelinde gördüğünüzü onaylayın.");
    const order = await getStore().get("orders", id);
    if (!order) throw new ActionError("Sipariş bulunamadı.");
    const r = await markPaid(id, { provider: "manual", ref: `manual:${ref}`, amount: order.total, actor: a.email, mode: "manual", raw: { note: "iyzico panelinden manuel doğrulama" } });
    return r.duplicate ? "Bu ödeme zaten kayıtlı." : "Ödeme doğrulandı ve kaydedildi.";
  });
}

export async function orderMarkRefunded(fd: FormData) {
  const a = await requireAdmin();
  const id = s(fd, "id");
  await run(`/admin/siparisler/${id}`, async () => {
    const amount = parseTL(s(fd, "amount"));
    const ref = s(fd, "ref");
    if (!amount || !ref) throw new ActionError("İade tutarı ve ödeme kuruluşu iade referansı zorunludur.");
    const store = getStore();
    const order = await store.get("orders", id);
    if (!order || order.payment_status !== "paid" && order.payment_status !== "partially_refunded") throw new ActionError("Yalnızca ödenmiş siparişler iade edilebilir.");
    if (amount > order.total) throw new ActionError("İade tutarı sipariş toplamını aşamaz.");
    await store.insert("payments", { id: newId(), order_id: id, provider: "manual", mode: "manual", status: "refunded", amount, provider_ref: `refund:${ref}`, verified_by: a.email, raw: {}, created_at: nowIso() });
    await store.update("orders", id, { payment_status: amount === order.total ? "refunded" : "partially_refunded", updated_at: nowIso() });
    await audit(a.email, "payment.refunded", "order", id, { amount, ref });
    return "İade kaydedildi. (İadenin kendisi ödeme kuruluşu panelinden yapılmalıdır.)";
  });
}

export async function orderSetShipping(fd: FormData) {
  const a = await requireAdmin();
  const id = s(fd, "id");
  await run(`/admin/siparisler/${id}`, async () => {
    const carrier = s(fd, "carrier").slice(0, 60);
    const code = s(fd, "tracking_code").slice(0, 80);
    if (!carrier || !code) throw new ActionError("Kargo firması ve takip numarası zorunludur.");
    const store = getStore();
    await store.update("orders", id, { carrier, tracking_code: code, updated_at: nowIso() });
    const existing = await store.findOne("shipments", { order_id: id });
    if (existing) await store.update("shipments", existing.id, { carrier, tracking_code: code });
    else await store.insert("shipments", { id: newId(), order_id: id, carrier, tracking_code: code, shipped_at: nowIso(), delivered_at: null });
    await audit(a.email, "order.shipping", "order", id, { carrier });
    return "Kargo bilgisi kaydedildi.";
  });
}

export async function orderSaveNote(fd: FormData) {
  const a = await requireAdmin();
  const id = s(fd, "id");
  await run(`/admin/siparisler/${id}`, async () => {
    await getStore().update("orders", id, { admin_note: s(fd, "admin_note").slice(0, 4000), updated_at: nowIso() });
    await audit(a.email, "order.note", "order", id);
    return "Not kaydedildi.";
  });
}

export async function orderCreateProduction(fd: FormData) {
  const a = await requireAdmin();
  const id = s(fd, "id");
  await run(`/admin/siparisler/${id}`, async () => {
    const created = await createProductionOrdersForOrder(id, a.email);
    return created.length ? `${created.length} üretim emri oluşturuldu.` : "Tüm kalemler için üretim emri zaten var.";
  });
}

export async function orderCreateReturn(fd: FormData) {
  const a = await requireAdmin();
  const id = s(fd, "id");
  await run(`/admin/siparisler/${id}`, async () => {
    const reason = s(fd, "reason").slice(0, 1000);
    if (!reason) throw new ActionError("İade nedeni zorunludur.");
    await getStore().insert("returns", { id: newId(), order_id: id, reason, status: "requested", amount: parseTL(s(fd, "amount")) ?? 0, created_at: nowIso() });
    await audit(a.email, "return.created", "order", id);
    return "İade kaydı oluşturuldu.";
  });
}

/* ── ürünler ───────────────────────────────────────────────── */
export async function productSave(fd: FormData) {
  const a = await requireAdmin();
  const existingId = s(fd, "id");
  const store = getStore();
  let targetId = existingId;
  await run(existingId ? `/admin/urunler/${existingId}` : "/admin/urunler", async () => {
    const name = s(fd, "name").toUpperCase();
    const code = s(fd, "code").toUpperCase();
    if (!name || !/^[A-Z]{1,4}-\d{3,4}$/.test(code)) throw new ActionError("Ürün adı ve geçerli bir ürün kodu (örn. RF-007) zorunludur.");
    const price = parseTL(s(fd, "base_price"));
    if (price === null) throw new ActionError("Geçerli bir satış fiyatı girin.");
    const readiness = s(fd, "readiness") as Product["readiness"];
    const status = s(fd, "status") as Product["status"];
    const all = await store.list("products");
    if (all.some((p) => p.code === code && p.id !== existingId)) throw new ActionError("Bu ürün kodu başka bir üründe kullanılıyor.");
    const slug = slugify(s(fd, "slug") || name);
    if (all.some((p) => p.slug === slug && p.id !== existingId)) throw new ActionError("Bu URL (slug) başka bir üründe kullanılıyor.");
    const data: Omit<Product, "id" | "created_at"> = {
      slug, code, name,
      subtitle: s(fd, "subtitle"),
      collection_id: s(fd, "collection_id"),
      category_id: s(fd, "category_id"),
      story: s(fd, "story"),
      material: s(fd, "material"),
      finish: s(fd, "finish"),
      dimensions: { width_mm: n(fd, "width_mm"), height_mm: n(fd, "height_mm"), depth_mm: n(fd, "depth_mm") },
      weight_g: n(fd, "weight_g"),
      production_method: s(fd, "production_method"),
      care: s(fd, "care"),
      box_contents: s(fd, "box_contents"),
      limitations: s(fd, "limitations"),
      lead_time_min_days: n(fd, "lead_time_min_days"),
      lead_time_max_days: n(fd, "lead_time_max_days"),
      base_price: price,
      tax_rate: n(fd, "tax_rate", 20),
      fulfillment: s(fd, "fulfillment") === "in_stock" ? "in_stock" : "made_to_order",
      stock: Math.max(0, Math.floor(n(fd, "stock"))),
      status: ["draft", "published", "archived"].includes(status) ? status : "draft",
      readiness: ["concept", "prototype", "approved"].includes(readiness) ? readiness : "concept",
      featured: b(fd, "featured"),
      sort: n(fd, "sort"),
      is_demo: b(fd, "is_demo"),
      seo_title: s(fd, "seo_title") || null,
      seo_description: s(fd, "seo_description") || null,
      updated_at: nowIso(),
    };
    if (data.lead_time_min_days > data.lead_time_max_days) throw new ActionError("En kısa üretim süresi en uzun süreden büyük olamaz.");
    if (existingId) {
      await store.update("products", existingId, data);
    } else {
      targetId = newId();
      await store.insert("products", { ...data, id: targetId, created_at: nowIso() });
    }
    const cost: Omit<ProductCost, "id"> = {
      product_id: targetId,
      production_cost: parseTL(s(fd, "production_cost")) ?? 0,
      packaging_cost: parseTL(s(fd, "packaging_cost")) ?? 0,
      shipping_cost: parseTL(s(fd, "shipping_cost")) ?? 0,
      commission_rate: n(fd, "commission_rate"),
      ad_cost_per_unit: parseTL(s(fd, "ad_cost_per_unit")) ?? 0,
      other_cost: parseTL(s(fd, "other_cost")) ?? 0,
      is_estimate: b(fd, "is_estimate"),
      updated_at: nowIso(),
    };
    const ec = await store.findOne("product_costs", { product_id: targetId });
    if (ec) await store.update("product_costs", ec.id, cost);
    else await store.insert("product_costs", { ...cost, id: newId() });
    await audit(a.email, existingId ? "product.update" : "product.create", "product", targetId, { code, status: data.status, readiness: data.readiness });
    return existingId ? "Ürün kaydedildi." : "Ürün oluşturuldu.";
  });
}

export async function variantSave(fd: FormData) {
  const a = await requireAdmin();
  const productId = s(fd, "product_id");
  await run(`/admin/urunler/${productId}`, async () => {
    const store = getStore();
    const id = s(fd, "id");
    const sku = s(fd, "sku").toUpperCase();
    if (!sku || !s(fd, "color_name")) throw new ActionError("SKU ve renk adı zorunludur.");
    const priceRaw = s(fd, "price");
    const data: Omit<ProductVariant, "id"> = {
      product_id: productId,
      sku,
      color_name: s(fd, "color_name"),
      color_hex: /^#[0-9a-f]{6}$/i.test(s(fd, "color_hex")) ? s(fd, "color_hex") : "#cccccc",
      material_note: s(fd, "material_note"),
      price: priceRaw ? parseTL(priceRaw) : null,
      lead_time_max_days: s(fd, "lead_time_max_days") ? n(fd, "lead_time_max_days") : null,
      is_default: b(fd, "is_default"),
      status: s(fd, "status") === "archived" ? "archived" : "published",
      sort: n(fd, "sort"),
    };
    if (id) await store.update("product_variants", id, data);
    else await store.insert("product_variants", { ...data, id: newId() });
    if (data.is_default) {
      for (const v of await store.list("product_variants", { eq: { product_id: productId } })) {
        if (v.sku !== sku && v.is_default) await store.update("product_variants", v.id, { is_default: false });
      }
    }
    await audit(a.email, "variant.save", "product", productId, { sku });
    return "Varyant kaydedildi.";
  });
}

export async function imageSave(fd: FormData) {
  const a = await requireAdmin();
  const productId = s(fd, "product_id");
  await run(`/admin/urunler/${productId}`, async () => {
    const src = s(fd, "src");
    if (!(src.startsWith("art:") || src.startsWith("/") || src.startsWith("https://"))) throw new ActionError("Görsel kaynağı /images/... yolu, https:// adresi veya art: placeholder olmalıdır.");
    const img: ProductImage = {
      id: newId(),
      product_id: productId,
      variant_id: s(fd, "variant_id") || null,
      src,
      alt: s(fd, "alt"),
      kind: (s(fd, "kind") || "front") as ProductImage["kind"],
      sort: n(fd, "sort"),
      is_concept: b(fd, "is_concept"),
    };
    if (!img.alt) throw new ActionError("Erişilebilirlik için alternatif metin zorunludur.");
    await getStore().insert("product_images", img);
    await audit(a.email, "image.add", "product", productId);
    return "Görsel eklendi.";
  });
}

export async function imageDelete(fd: FormData) {
  const a = await requireAdmin();
  const productId = s(fd, "product_id");
  await run(`/admin/urunler/${productId}`, async () => {
    await getStore().remove("product_images", s(fd, "id"));
    await audit(a.email, "image.delete", "product", productId);
    return "Görsel kaldırıldı.";
  });
}

export async function productionFileUpload(fd: FormData) {
  const a = await requireAdmin();
  const productId = s(fd, "product_id");
  await run(`/admin/urunler/${productId}`, async () => {
    const file = fd.get("file");
    if (!(file instanceof File) || file.size === 0) throw new ActionError("Dosya seçin.");
    const saved = await saveUpload("production-files", file);
    await getStore().insert("production_files", {
      id: newId(),
      product_id: productId,
      kind: (s(fd, "kind") || "other") as "cut",
      filename: file.name.replace(/[^\w.\-ğüşöçıİĞÜŞÖÇ ]/g, "_").slice(0, 120),
      storage_path: saved.storage_path,
      mime: saved.mime,
      size: saved.size,
      uploaded_at: nowIso(),
    });
    await audit(a.email, "production_file.upload", "product", productId, { kind: s(fd, "kind") });
    return "Üretim dosyası özel depoya yüklendi.";
  });
}

/* ── üreticiler ────────────────────────────────────────────── */
export async function supplierSave(fd: FormData) {
  const a = await requireAdmin();
  const id = s(fd, "id");
  await run("/admin/ureticiler", async () => {
    if (!s(fd, "name")) throw new ActionError("Firma adı zorunludur.");
    const list = (k: string) => s(fd, k).split(",").map((x) => x.trim()).filter(Boolean);
    const data: Omit<Supplier, "id" | "created_at"> = {
      name: s(fd, "name"),
      contact_person: s(fd, "contact_person"),
      phone: s(fd, "phone"),
      email: s(fd, "email"),
      address: s(fd, "address"),
      methods: list("methods"),
      materials: list("materials"),
      unit_price_note: s(fd, "unit_price_note"),
      batch_price_note: s(fd, "batch_price_note"),
      avg_lead_days: n(fd, "avg_lead_days"),
      notes: s(fd, "notes"),
      active: b(fd, "active"),
    };
    const store = getStore();
    if (id) await store.update("suppliers", id, data);
    else await store.insert("suppliers", { ...data, id: newId(), created_at: nowIso() });
    await audit(a.email, id ? "supplier.update" : "supplier.create", "supplier", id || null, { name: data.name });
    return "Üretici kaydedildi.";
  });
}

export async function supplierProductSave(fd: FormData) {
  const a = await requireAdmin();
  await run("/admin/ureticiler", async () => {
    const supplier_id = s(fd, "supplier_id");
    const product_id = s(fd, "product_id");
    const unit = parseTL(s(fd, "unit_cost"));
    if (!supplier_id || !product_id || unit === null) throw new ActionError("Üretici, ürün ve birim maliyet zorunludur.");
    const batch = s(fd, "batch_costs")
      .split(/\n|;/)
      .map((l) => l.split(":").map((x) => x.trim()))
      .filter((p) => p.length === 2 && Number(p[0]) > 0)
      .map(([q, c]) => ({ min_qty: Number(q), unit_cost: parseTL(c) ?? 0 }));
    const store = getStore();
    const existing = await store.findOne("supplier_products", { supplier_id, product_id });
    const data = { supplier_id, product_id, unit_cost: unit, batch_costs: batch, lead_days: n(fd, "lead_days") };
    if (existing) await store.update("supplier_products", existing.id, data);
    else await store.insert("supplier_products", { ...data, id: newId() });
    await audit(a.email, "supplier_product.save", "supplier", supplier_id, { product_id });
    return "Üretim fiyatı kaydedildi.";
  });
}

/* ── üretim emirleri ───────────────────────────────────────── */
export async function productionOrderUpdate(fd: FormData) {
  const a = await requireAdmin();
  const id = s(fd, "id");
  await run(`/admin/uretim/${id}`, async () => {
    const status = s(fd, "status") as ProductionOrder["status"];
    const patch: Partial<ProductionOrder> = {
      status: ["draft", "sent", "in_production", "delivered", "rejected", "cancelled"].includes(status) ? status : "draft",
      supplier_id: s(fd, "supplier_id") || null,
      due_date: /^\d{4}-\d{2}-\d{2}$/.test(s(fd, "due_date")) ? s(fd, "due_date") : null,
      supplier_cost: parseTL(s(fd, "supplier_cost")) ?? 0,
      thickness_mm: s(fd, "thickness_mm") ? n(fd, "thickness_mm") : null,
      bending_instructions: s(fd, "bending_instructions"),
      assembly_instructions: s(fd, "assembly_instructions"),
      finish: s(fd, "finish"),
      qc_criteria: s(fd, "qc_criteria"),
      notes: s(fd, "notes"),
    };
    await getStore().update("production_orders", id, patch);
    await audit(a.email, "production.update", "production_order", id, { status: patch.status });
    return "Üretim emri güncellendi.";
  });
}

/* ── talepler ──────────────────────────────────────────────── */
export async function requestUpdate(fd: FormData) {
  const a = await requireAdmin();
  await run("/admin/talepler", async () => {
    const id = s(fd, "id");
    const store = getStore();
    if (s(fd, "type") === "contact") {
      const status = s(fd, "status") as "new" | "answered" | "closed";
      await store.update("contact_requests", id, { status });
    } else {
      const quote = s(fd, "quote_amount");
      await store.update("trade_requests", id, {
        status: s(fd, "status") as "new",
        quote_amount: quote ? parseTL(quote) : null,
        admin_note: s(fd, "admin_note").slice(0, 4000),
      });
    }
    await audit(a.email, "request.update", s(fd, "type"), id, { status: s(fd, "status") });
    return "Talep güncellendi.";
  });
}

/* ── içerik ────────────────────────────────────────────────── */
const navSchema = z.array(z.object({ label: z.string().min(1).max(40), href: z.string().regex(/^\/[\w\-/]*$/) })).max(6);

export async function contentSave(fd: FormData) {
  const a = await requireAdmin();
  await run("/admin/icerik", async () => {
    const store = getStore();
    const current = mergeContent(await store.getSetting("site"));
    const lines = (k: string) => s(fd, k).split("\n").map((x) => x.trim()).filter(Boolean);
    let nav = current.header_nav;
    try {
      nav = navSchema.parse(lines("header_nav").map((l) => { const [label, href] = l.split("|").map((x) => x.trim()); return { label, href }; }));
    } catch {
      throw new ActionError("Menü satırları “Etiket | /adres” biçiminde olmalı (en fazla 6).");
    }
    const url = (k: string) => { const v = s(fd, k); if (v && !/^https:\/\//.test(v)) throw new ActionError("Sosyal medya bağlantısı https:// ile başlamalıdır."); return v; };
    const next = {
      ...current,
      announcement: s(fd, "announcement"),
      header_nav: nav,
      hero: { ...current.hero, eyebrow: s(fd, "hero.eyebrow"), title: s(fd, "hero.title"), subtitle: s(fd, "hero.subtitle"), cta_label: s(fd, "hero.cta_label"), cta_href: s(fd, "hero.cta_href") || "/objeler", image: s(fd, "hero.image") || current.hero.image },
      selected: { title: s(fd, "selected.title"), intro: s(fd, "selected.intro") },
      collection_feature: { ...current.collection_feature, title: s(fd, "collection_feature.title"), body: s(fd, "collection_feature.body"), image: s(fd, "collection_feature.image") || current.collection_feature.image },
      material_study: { title: s(fd, "material_study.title"), body: s(fd, "material_study.body"), notes: lines("material_study.notes") },
      made_to_order: { title: s(fd, "made_to_order.title"), body: s(fd, "made_to_order.body"), steps: lines("made_to_order.steps") },
      studio: { title: s(fd, "studio.title"), body: s(fd, "studio.body") },
      professional: { title: s(fd, "professional.title"), body: s(fd, "professional.body") },
      newsletter: { ...current.newsletter, title: s(fd, "newsletter.title"), body: s(fd, "newsletter.body") },
      contact: { email: s(fd, "contact.email"), phone: s(fd, "contact.phone"), address: s(fd, "contact.address"), hours: s(fd, "contact.hours") },
      social: { instagram: url("social.instagram") },
      commerce: {
        shipping_fee: parseTL(s(fd, "commerce.shipping_fee")) ?? current.commerce.shipping_fee,
        free_shipping_threshold: s(fd, "commerce.free_shipping_threshold") ? parseTL(s(fd, "commerce.free_shipping_threshold")) : null,
        shipping_days_min: n(fd, "commerce.shipping_days_min", 1),
        shipping_days_max: n(fd, "commerce.shipping_days_max", 3),
      },
      seo: { default_title: s(fd, "seo.default_title"), default_description: s(fd, "seo.default_description") },
    };
    await store.setSetting("site", next);
    await audit(a.email, "content.update", "site_settings", "site");
    return "Site içeriği kaydedildi.";
  });
}

export async function journalSave(fd: FormData) {
  const a = await requireAdmin();
  await run("/admin/icerik", async () => {
    const id = s(fd, "id");
    const title = s(fd, "title");
    if (!title) throw new ActionError("Başlık zorunludur.");
    const status = s(fd, "status") === "published" ? "published" : "draft";
    const data = {
      slug: slugify(s(fd, "slug") || title),
      title,
      excerpt: s(fd, "excerpt"),
      category: s(fd, "category"),
      body: s(fd, "body").split(/\n{2,}/).map((p) => p.trim()).filter(Boolean),
      cover: s(fd, "cover") || "art:fold:amber:ivory",
      author: s(fd, "author") || "KIRILIM STUDIO",
      status: status as "published" | "draft",
      published_at: status === "published" ? s(fd, "published_at") || nowIso() : null,
    };
    const store = getStore();
    if (id) await store.update("journal_posts", id, data);
    else await store.insert("journal_posts", { ...data, id: newId() });
    await audit(a.email, "journal.save", "journal_post", id || null, { slug: data.slug, status });
    return "Yazı kaydedildi.";
  });
}

export async function legalSave(fd: FormData) {
  const a = await requireAdmin();
  await run("/admin/icerik", async () => {
    const id = s(fd, "id");
    const version = s(fd, "version");
    if (!version) throw new ActionError("Her değişiklikte yeni bir sürüm numarası girin.");
    const store = getStore();
    const prev = await store.get("legal_documents", id);
    if (!prev) throw new ActionError("Belge bulunamadı.");
    if (prev.version === version) throw new ActionError("Belge içeriği değiştiğinde sürüm numarası da değişmelidir (onay kayıtları sürüme bağlıdır).");
    await store.update("legal_documents", id, {
      title: s(fd, "title"),
      version,
      body: s(fd, "body").split(/\n{2,}/).map((p) => p.trim()).filter(Boolean),
      is_draft: b(fd, "is_draft"),
      updated_at: nowIso(),
    });
    await audit(a.email, "legal.update", "legal_document", id, { from: prev.version, to: version });
    return "Yasal metin yeni sürümüyle kaydedildi.";
  });
}
