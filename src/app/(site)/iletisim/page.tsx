import { PageHead } from "@/components/layout/PageHead";
import { ContactForm } from "@/components/forms/ContactForm";
import { getContent } from "@/lib/catalog";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: "İletişim", description: "KIRILIM STUDIO ile iletişime geçin.", path: "/iletisim" });

export default async function ContactPage() {
  const { contact, social } = await getContent();
  return (
    <>
      <PageHead crumbs={[{ name: "İletişim", path: "/iletisim" }]} eyebrow="Contact" title="İletişim" />
      <section className="container g12" style={{ rowGap: 48, paddingBottom: "var(--section)" }}>
        <div style={{ gridColumn: "1 / span 4" }}>
          <dl className="kv" style={{ gridTemplateColumns: "1fr", gap: 4 }}>
            <dt className="eyebrow">Stüdyo</dt><dd style={{ marginBottom: 20 }}>{contact.address || "Antalya, Türkiye"}</dd>
            {contact.email && (<><dt className="eyebrow">E-posta</dt><dd style={{ marginBottom: 20 }}><a className="link" href={`mailto:${contact.email}`}>{contact.email}</a></dd></>)}
            {contact.phone && (<><dt className="eyebrow">Telefon</dt><dd style={{ marginBottom: 20 }}>{contact.phone}</dd></>)}
            {contact.hours && (<><dt className="eyebrow">Çalışma saatleri</dt><dd style={{ marginBottom: 20 }}>{contact.hours}</dd></>)}
            {social.instagram && (<><dt className="eyebrow">Instagram</dt><dd><a className="link" href={social.instagram} target="_blank" rel="noopener noreferrer">Instagram</a></dd></>)}
          </dl>
          {!contact.email && <p className="muted small" style={{ marginTop: 12 }}>Doğrudan iletişim bilgileri yakında eklenecek. Bu süre içinde formu kullanabilirsiniz.</p>}
        </div>
        <div style={{ gridColumn: "6 / span 7" }}><ContactForm /></div>
      </section>
    </>
  );
}
