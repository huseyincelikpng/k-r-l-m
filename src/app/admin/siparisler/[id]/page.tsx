import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth/admin";
import { AdminShell } from "@/components/admin/AdminShell";
import { PaymentPill, StatusPill, flashFrom } from "@/components/admin/bits";
import { getStore } from "@/lib/data/store";
import { allowedTransitions, canTransition, ORDER_STATUS_LABEL } from "@/lib/orders/status";
import { formatDateTime, formatPrice } from "@/lib/format";
import { orderCreateProduction, orderCreateReturn, orderMarkRefunded, orderSaveNote, orderSetShipping, orderSetStatus, orderVerifyPayment } from "../../actions";
import type { Address } from "@/lib/types";

export const dynamic = "force-dynamic";

function Addr({ a }: { a: Address }) {
  return <p className="small">{a.full_name}<br />{a.line1}{a.line2 ? `, ${a.line2}` : ""}<br />{a.district} / {a.city} {a.postal_code}<br />{a.phone}{a.company ? <><br />{a.company} {a.tax_id}</> : a.tax_id ? <><br />{a.tax_id}</> : null}</p>;
}

export default async function OrderDetail({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | undefined>> }) {
  const session = await requireAdmin();
  const { id } = await params;
  const store = getStore();
  const order = await store.get("orders", id);
  if (!order) notFound();
  const [items, payments, pos, returns, logs] = await Promise.all([
    store.list("order_items", { eq: { order_id: id } }),
    store.list("payments", { eq: { order_id: id } }),
    store.list("production_orders", { eq: { order_id: id } }),
    store.list("returns", { eq: { order_id: id } }),
    store.list("audit_logs", { eq: { entity_id: id }, order: { column: "created_at", ascending: false }, limit: 30 }),
  ]);
  const next = allowedTransitions(order.status);

  return (
    <AdminShell session={session} title={`Sipariş ${order.number}`} flash={flashFrom(await searchParams)} actions={<Link href="/admin/siparisler" className="btn btn--ghost btn--small">← Siparişler</Link>}>
      {order.is_test && <p className="flash flash--err">TEST SİPARİŞİ — gerçek satış değildir, atölyeye gönderilmemelidir.</p>}
      <div className="panel-grid panel-grid--3">
        <div className="panel-grid">
          <section className="panel">
            <h2>Durum</h2>
            <div className="btn-row"><StatusPill status={order.status} /> <PaymentPill status={order.payment_status} /> <span className="small muted">Sağlayıcı: {order.payment_provider}</span></div>
            {next.length > 0 ? (
              <form action={orderSetStatus} className="admin-form">
                <input type="hidden" name="id" value={order.id} />
                <div className="form-row form-row--2">
                  <div className="field"><label htmlFor="st">Yeni durum</label>
                    <select id="st" name="status" className="select">
                      {next.map((s) => { const c = canTransition(order.status, s, order.payment_status); return <option key={s} value={s} disabled={!c.ok}>{ORDER_STATUS_LABEL[s]}{!c.ok ? " (ödeme doğrulanmalı)" : ""}</option>; })}
                    </select>
                  </div>
                  <div className="field"><label htmlFor="note">Not (isteğe bağlı)</label><input id="note" name="note" className="input" maxLength={300} /></div>
                </div>
                <button className="btn btn--small" type="submit" style={{ justifySelf: "start" }}>Durumu güncelle</button>
              </form>
            ) : <p className="small muted">Bu durumdan başka bir duruma geçilemez.</p>}
          </section>

          <section className="panel">
            <h2>Kalemler</h2>
            <div className="table-wrap">
              <table className="admin-table">
                <thead><tr><th>Ürün</th><th>Renk</th><th className="num">Adet</th><th className="num">Birim</th><th className="num">Tutar</th><th className="num">Süre</th></tr></thead>
                <tbody>
                  {items.map((i) => <tr key={i.id}><td>{i.name} <span className="meta muted">{i.code}</span></td><td>{i.color}</td><td className="num">{i.qty}</td><td className="num">{formatPrice(i.unit_price)}</td><td className="num">{formatPrice(i.line_total)}</td><td className="num">{i.lead_time_max_days} g</td></tr>)}
                  <tr><td colSpan={4}>Ara toplam</td><td className="num">{formatPrice(order.subtotal)}</td><td /></tr>
                  <tr><td colSpan={4}>Kargo</td><td className="num">{formatPrice(order.shipping_fee)}</td><td /></tr>
                  {order.discount > 0 && <tr><td colSpan={4}>İndirim {order.discount_label}</td><td className="num">−{formatPrice(order.discount)}</td><td /></tr>}
                  <tr><td colSpan={4}><strong>Toplam (KDV dahil)</strong></td><td className="num"><strong>{formatPrice(order.total)}</strong></td><td /></tr>
                </tbody>
              </table>
            </div>
            {order.note && <p className="small"><strong>Müşteri notu:</strong> {order.note}</p>}
          </section>

          <section className="panel">
            <h2>Üretim emirleri</h2>
            {pos.length > 0 ? (
              <ul className="status-list">{pos.map((p) => <li key={p.id}><Link className="link" href={`/admin/uretim/${p.id}`}>{p.number} · {p.product_code} × {p.qty}</Link><span className="pill">{p.status}</span></li>)}</ul>
            ) : <p className="small muted">Henüz üretim emri yok.</p>}
            <form action={orderCreateProduction}><input type="hidden" name="id" value={order.id} /><button className="btn btn--secondary btn--small" type="submit" disabled={order.payment_status !== "paid"}>Eksik üretim emirlerini oluştur</button></form>
            {order.payment_status !== "paid" && <p className="small muted">Üretim emri için ödeme doğrulanmış olmalıdır.</p>}
          </section>

          <section className="panel">
            <h2>İşlem kayıtları</h2>
            <ul className="status-list">{logs.map((l) => <li key={l.id}><span>{l.action} <span className="muted">· {l.actor}</span>{l.data && (l.data as { status?: string }).status ? <span className="muted"> · {(l.data as { status?: string }).status}</span> : null}</span><span className="muted small">{formatDateTime(l.created_at)}</span></li>)}</ul>
          </section>
        </div>

        <div className="panel-grid">
          <section className="panel">
            <h2>Müşteri</h2>
            <p className="small">{order.customer_name}<br /><a className="link" href={`mailto:${order.customer_email}`}>{order.customer_email}</a><br />{order.customer_phone}</p>
            <p className="small muted">Pazarlama izni: {order.marketing_opt_in ? "var" : "yok"} · Sözleşme sürümleri: {Object.entries(order.legal_versions).map(([k, v]) => `${k} v${v}`).join(", ")}</p>
            <h2>Teslimat adresi</h2><Addr a={order.shipping_address} />
            <h2>Fatura adresi</h2><Addr a={order.billing_address} />
          </section>

          <section className="panel">
            <h2>Ödeme</h2>
            <ul className="status-list">{payments.map((p) => <li key={p.id}><span>{p.provider} · {p.mode} · {p.status}<br /><span className="meta muted">{p.provider_ref}</span></span><span>{formatPrice(p.amount)}</span></li>)}</ul>
            {payments.length === 0 && <p className="small muted">Ödeme kaydı yok.</p>}
            {order.payment_status !== "paid" && order.payment_status !== "refunded" && (
              <form action={orderVerifyPayment} className="admin-form">
                <input type="hidden" name="id" value={order.id} />
                <p className="small">Ödeme bağlantısıyla yapılan ödemeyi iyzico panelinde gördükten sonra işlem referansını girin. Panelde görülmeyen ödeme onaylanmaz.</p>
                <div className="field"><label htmlFor="ref">iyzico işlem / ödeme no</label><input id="ref" name="ref" className="input" required /></div>
                <label className="check"><input type="checkbox" name="confirm" /><span>{formatPrice(order.total)} tutarındaki ödemeyi ödeme kuruluşu panelinde başarılı olarak gördüm.</span></label>
                <button className="btn btn--small" type="submit" style={{ justifySelf: "start" }}>Ödemeyi doğrula</button>
              </form>
            )}
            {(order.payment_status === "paid" || order.payment_status === "partially_refunded") && (
              <form action={orderMarkRefunded} className="admin-form">
                <input type="hidden" name="id" value={order.id} />
                <div className="form-row form-row--2">
                  <div className="field"><label htmlFor="ramt">İade tutarı (TL)</label><input id="ramt" name="amount" className="input" /></div>
                  <div className="field"><label htmlFor="rref">İade referansı</label><input id="rref" name="ref" className="input" /></div>
                </div>
                <button className="btn btn--secondary btn--small" type="submit" style={{ justifySelf: "start" }}>İadeyi kaydet</button>
              </form>
            )}
          </section>

          <section className="panel">
            <h2>Kargo</h2>
            <form action={orderSetShipping} className="admin-form">
              <input type="hidden" name="id" value={order.id} />
              <div className="form-row form-row--2">
                <div className="field"><label htmlFor="car">Kargo firması</label><input id="car" name="carrier" className="input" defaultValue={order.carrier ?? ""} /></div>
                <div className="field"><label htmlFor="trk">Takip no</label><input id="trk" name="tracking_code" className="input" defaultValue={order.tracking_code ?? ""} /></div>
              </div>
              <button className="btn btn--secondary btn--small" type="submit" style={{ justifySelf: "start" }}>Kaydet</button>
            </form>
          </section>

          <section className="panel">
            <h2>İade / cayma</h2>
            {returns.map((r) => <p key={r.id} className="small">{formatDateTime(r.created_at)} · {r.status} · {r.reason}</p>)}
            <form action={orderCreateReturn} className="admin-form">
              <input type="hidden" name="id" value={order.id} />
              <div className="field"><label htmlFor="rsn">Neden</label><input id="rsn" name="reason" className="input" /></div>
              <div className="field"><label htmlFor="ramt2">Tutar (TL)</label><input id="ramt2" name="amount" className="input" /></div>
              <button className="btn btn--secondary btn--small" type="submit" style={{ justifySelf: "start" }}>İade kaydı oluştur</button>
            </form>
          </section>

          <section className="panel">
            <h2>İç not</h2>
            <form action={orderSaveNote} className="admin-form">
              <input type="hidden" name="id" value={order.id} />
              <textarea name="admin_note" className="textarea" defaultValue={order.admin_note} aria-label="İç not" />
              <button className="btn btn--secondary btn--small" type="submit" style={{ justifySelf: "start" }}>Notu kaydet</button>
            </form>
            <p className="small muted">Oluşturulma {formatDateTime(order.created_at)} · Güncelleme {formatDateTime(order.updated_at)}</p>
          </section>
        </div>
      </div>
    </AdminShell>
  );
}
