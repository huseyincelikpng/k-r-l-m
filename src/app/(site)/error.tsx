"use client";
import Link from "next/link";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <section className="container error-page">
      <p className="eyebrow">Hata</p>
      <h1 className="display-l" style={{ maxWidth: "14ch" }}>Bir şeyler ters gitti.</h1>
      <p className="lede muted">Sayfa yüklenirken beklenmeyen bir sorun oluştu. Lütfen tekrar deneyin.</p>
      <div style={{ display: "flex", gap: 16 }}>
        <button type="button" className="btn" onClick={reset}>Tekrar dene</button>
        <Link href="/" className="btn btn--secondary">Ana sayfa</Link>
      </div>
    </section>
  );
}
