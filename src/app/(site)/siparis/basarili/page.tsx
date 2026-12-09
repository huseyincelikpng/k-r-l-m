import Link from "next/link";

export const metadata = { title: "Siparişiniz alındı", robots: { index: false } };

export default async function SuccessPage({ searchParams }: { searchParams: Promise<{ no?: string; odeme?: string; eposta?: string }> }) {
  const sp = await searchParams;
  const no = sp.no && /^[A-Z0-9-]{6,24}$/.test(sp.no) ? sp.no : null;
  const paid = sp.odeme === "1";
  return (
    <section className="container error-page">
      <p className="eyebrow">Teşekkürler</p>
      <h1 className="display-l" style={{ maxWidth: "14ch" }}>{paid ? "Ödemeniz alındı." : "Siparişiniz alındı."}</h1>
      {no && <p className="meta">Sipariş numarası: {no}</p>}
      <div className="prose">
        {paid ? (
          <p>Ödemeniz ödeme kuruluşu tarafından doğrulandı. Objeniz üretim planlamasına alınacak; her adımı sipariş takibi sayfasından izleyebilirsiniz.</p>
        ) : (
          <p>Ödeme bağlantınız stüdyo tarafından iletilecektir. Ödeme doğrulanmadan üretime başlanmaz. Sipariş numaranızı not etmenizi öneririz.</p>
        )}
        {sp.eposta === "1" ? (
          <p>Sipariş özetini e-posta adresinize gönderdik.</p>
        ) : (
          <p className="muted small">Not: Otomatik e-posta bildirimi şu anda etkin değil; sipariş bilgileriniz stüdyo tarafından ayrıca iletilecektir.</p>
        )}
      </div>
      <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
        {no && <Link href={`/siparis-takibi?no=${encodeURIComponent(no)}`} className="btn">Siparişi takip et</Link>}
        <Link href="/objeler" className="btn btn--secondary">Objelere dön</Link>
      </div>
    </section>
  );
}
