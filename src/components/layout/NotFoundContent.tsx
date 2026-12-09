import Link from "next/link";

export function NotFoundContent() {
  return (
    <section className="container error-page">
      <p className="eyebrow">404</p>
      <h1 className="display-l" style={{ maxWidth: "14ch" }}>Bu sayfa ışığı başka yöne kırmış.</h1>
      <p className="lede muted">Aradığınız sayfa taşınmış ya da hiç var olmamış olabilir.</p>
      <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
        <Link href="/" className="btn">Ana sayfa</Link>
        <Link href="/objeler" className="btn btn--secondary">Tüm objeler</Link>
        <Link href="/arama" className="btn btn--ghost">Arama</Link>
      </div>
    </section>
  );
}
