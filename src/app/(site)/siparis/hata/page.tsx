import Link from "next/link";

export const metadata = { title: "Ödeme tamamlanamadı", robots: { index: false } };

export default async function FailurePage({ searchParams }: { searchParams: Promise<{ no?: string }> }) {
  const sp = await searchParams;
  const no = sp.no && /^[A-Z0-9-]{6,24}$/.test(sp.no) ? sp.no : null;
  return (
    <section className="container error-page">
      <p className="eyebrow">Ödeme</p>
      <h1 className="display-l" style={{ maxWidth: "16ch" }}>Ödeme tamamlanamadı.</h1>
      {no && <p className="meta">Sipariş numarası: {no}</p>}
      <div className="prose">
        <p>Ödemeniz onaylanmadı veya doğrulanamadı; kartınızdan tahsilat yapıldıysa ödeme kuruluşu tarafından iade edilir. Siparişiniz “ödeme bekleniyor” durumunda kalır ve üretime alınmaz.</p>
        <p>Tekrar denemek veya yardım almak için bizimle iletişime geçebilirsiniz.</p>
      </div>
      <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
        <Link href="/iletisim" className="btn">İletişim</Link>
        <Link href="/sepet" className="btn btn--secondary">Çantaya dön</Link>
      </div>
    </section>
  );
}
