import Link from "next/link";
import { PageHead } from "@/components/layout/PageHead";
import { isSupabaseConfigured } from "@/config/env";
import { getCurrentUser } from "@/lib/supabase/server";
import { getStore } from "@/lib/data/store";
import { ORDER_STATUS_LABEL, PAYMENT_STATUS_LABEL } from "@/lib/orders/status";
import { formatDate, formatPrice } from "@/lib/format";
import { LoginForm } from "./LoginForm";
import { signOut } from "./actions";

export const metadata = { title: "Hesabım", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function AccountPage() {
  if (!isSupabaseConfigured()) {
    return (
      <>
        <PageHead eyebrow="Account" title="Hesabım" size="m" />
        <section className="container g12" style={{ paddingBottom: "var(--section)", rowGap: 32 }}>
          <div className="stack" style={{ gridColumn: "1 / span 6" }}>
            <p className="notice">Müşteri hesapları, güvenli kimlik doğrulama altyapısı bağlandığında etkinleşecek. Bu süre içinde üye olmadan sipariş verebilir ve siparişinizi takip edebilirsiniz.</p>
            <Link href="/siparis-takibi" className="btn" style={{ justifySelf: "start" }}>Sipariş takibi</Link>
          </div>
        </section>
      </>
    );
  }

  const user = await getCurrentUser();
  if (!user) {
    return (
      <>
        <PageHead eyebrow="Account" title="Hesabım" lede="Siparişlerinizi ve üretim durumlarını tek yerden izleyin." size="m" />
        <section className="container g12" style={{ paddingBottom: "var(--section)", rowGap: 48 }}>
          <div style={{ gridColumn: "1 / span 5" }}><LoginForm /></div>
          <div style={{ gridColumn: "8 / span 5" }} className="stack">
            <p className="muted">Üye olmadan verdiğiniz siparişleri sipariş numarası ve e-posta adresinizle de takip edebilirsiniz.</p>
            <Link href="/siparis-takibi" className="arrow-link">Sipariş takibi</Link>
          </div>
        </section>
      </>
    );
  }

  // Yalnızca doğrulanmış kullanıcıya ait siparişler: kullanıcı kimliği veya doğrulanmış e-posta eşleşmesi
  const store = getStore();
  const [byUser, byEmail] = await Promise.all([
    store.list("orders", { eq: { user_id: user.id }, order: { column: "created_at", ascending: false } }),
    user.email_confirmed_at && user.email ? store.list("orders", { eq: { customer_email: user.email.toLowerCase() }, order: { column: "created_at", ascending: false } }) : Promise.resolve([]),
  ]);
  const orders = [...new Map([...byUser, ...byEmail].map((o) => [o.id, o])).values()];

  return (
    <>
      <PageHead eyebrow="Account" title="Hesabım" size="m" />
      <section className="container account-grid" style={{ paddingBottom: "var(--section)" }}>
        <aside className="stack">
          <p className="small muted">Giriş yapılan adres</p>
          <p>{user.email}</p>
          <form action={signOut}><button type="submit" className="btn btn--secondary btn--small">Çıkış yap</button></form>
        </aside>
        <div className="stack" style={{ ["--stack" as string]: "16px" }}>
          <h2 className="display-s">Siparişlerim</h2>
          {orders.length === 0 && <p className="muted">Henüz siparişiniz yok.</p>}
          {orders.map((o) => (
            <article key={o.id} className="order-card">
              <p className="eyebrow">{o.number} · {formatDate(o.created_at)}{o.is_test ? " · TEST" : ""}</p>
              <p className="display-s" style={{ fontSize: "1.375rem" }}>{ORDER_STATUS_LABEL[o.status]}</p>
              <p className="small muted">{PAYMENT_STATUS_LABEL[o.payment_status]} · {formatPrice(o.total)}</p>
              {o.tracking_code && <p className="small">Kargo: {o.carrier} · <span className="meta">{o.tracking_code}</span></p>}
              <p className="small">Bakım talimatları ve ürün hikâyeleri: <Link className="link" href="/bakim-rehberi">bakım rehberi</Link></p>
              <Link href={`/siparis-takibi?no=${o.number}`} className="arrow-link" style={{ justifySelf: "start" }}>Üretim adımları</Link>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
