import { requireAdmin } from "@/lib/auth/admin";
import { AdminShell } from "@/components/admin/AdminShell";
import { flashFrom } from "@/components/admin/bits";
import { getStore } from "@/lib/data/store";
import { mergeContent } from "@/lib/content";
import { kurusToInput } from "@/lib/money";
import { contentSave, journalSave, legalSave } from "../actions";
import type { JournalPost } from "@/lib/types";

export const dynamic = "force-dynamic";

function F({ name, label, value, area = false }: { name: string; label: string; value: string | number | null | undefined; area?: boolean }) {
  const id = `c-${name.replace(/\./g, "-")}`;
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {area ? <textarea id={id} name={name} className="textarea" defaultValue={value ?? ""} /> : <input id={id} name={name} className="input" defaultValue={value ?? ""} />}
    </div>
  );
}

function JournalForm({ p }: { p?: JournalPost }) {
  return (
    <form action={journalSave} className="admin-form" style={{ borderTop: "1px solid var(--c-line)", paddingTop: 16 }}>
      <input type="hidden" name="id" value={p?.id ?? ""} />
      <div className="form-row form-row--3b"><F name="title" label="Başlık" value={p?.title} /><F name="slug" label="URL (slug)" value={p?.slug} /><F name="category" label="Kategori" value={p?.category} /></div>
      <F name="excerpt" label="Özet" value={p?.excerpt} />
      <F name="body" label="Metin (paragrafları boş satırla ayırın; ara başlık için satırı “## ” ile başlatın)" value={p?.body.join("\n\n")} area />
      <div className="form-row form-row--3b">
        <F name="cover" label="Kapak görseli" value={p?.cover} />
        <F name="author" label="Yazar" value={p?.author ?? "KIRILIM STUDIO"} />
        <div className="field"><label htmlFor={`js-${p?.id ?? "new"}`}>Durum</label><select id={`js-${p?.id ?? "new"}`} name="status" className="select" defaultValue={p?.status ?? "draft"}><option value="draft">Taslak</option><option value="published">Yayında</option></select></div>
      </div>
      <input type="hidden" name="published_at" value={p?.published_at ?? ""} />
      <button className="btn btn--secondary btn--small" type="submit" style={{ justifySelf: "start" }}>{p ? "Yazıyı kaydet" : "Yeni yazı oluştur"}</button>
    </form>
  );
}

export default async function ContentAdmin({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const session = await requireAdmin();
  const store = getStore();
  const [raw, posts, legal] = await Promise.all([store.getSetting("site"), store.list("journal_posts"), store.list("legal_documents")]);
  const c = mergeContent(raw);
  return (
    <AdminShell session={session} title="İçerik yönetimi" flash={flashFrom(await searchParams)}>
      <form action={contentSave} className="admin-form panel-grid panel-grid--2">
        <section className="panel">
          <h2>Genel</h2>
          <F name="announcement" label="Duyuru şeridi (boş = gizli)" value={c.announcement} />
          <F name="header_nav" label="Üst menü (her satır: Etiket | /adres)" value={c.header_nav.map((n) => `${n.label} | ${n.href}`).join("\n")} area />
          <h2>Hero</h2>
          <F name="hero.eyebrow" label="Üst satır" value={c.hero.eyebrow} />
          <F name="hero.title" label="Başlık" value={c.hero.title} />
          <F name="hero.subtitle" label="Alt metin" value={c.hero.subtitle} />
          <div className="form-row form-row--2"><F name="hero.cta_label" label="Buton metni" value={c.hero.cta_label} /><F name="hero.cta_href" label="Buton adresi" value={c.hero.cta_href} /></div>
          <F name="hero.image" label="Hero görseli (/images/... veya art:...)" value={c.hero.image} />
          <h2>Seçili objeler</h2>
          <F name="selected.title" label="Başlık" value={c.selected.title} />
          <F name="selected.intro" label="Giriş" value={c.selected.intro} area />
          <h2>Koleksiyon bölümü</h2>
          <F name="collection_feature.title" label="Başlık" value={c.collection_feature.title} />
          <F name="collection_feature.body" label="Metin" value={c.collection_feature.body} area />
          <F name="collection_feature.image" label="Görsel" value={c.collection_feature.image} />
          <h2>Malzeme çalışması</h2>
          <F name="material_study.title" label="Başlık" value={c.material_study.title} />
          <F name="material_study.body" label="Metin" value={c.material_study.body} area />
          <F name="material_study.notes" label="Notlar (her satır bir madde)" value={c.material_study.notes.join("\n")} area />
        </section>
        <section className="panel">
          <h2>Sipariş üzerine üretim</h2>
          <F name="made_to_order.title" label="Başlık" value={c.made_to_order.title} />
          <F name="made_to_order.body" label="Metin" value={c.made_to_order.body} area />
          <F name="made_to_order.steps" label="Adımlar (her satır bir adım)" value={c.made_to_order.steps.join("\n")} area />
          <h2>Stüdyo · Profesyoneller · Bülten</h2>
          <F name="studio.title" label="Stüdyo başlığı" value={c.studio.title} />
          <F name="studio.body" label="Stüdyo metni" value={c.studio.body} area />
          <F name="professional.title" label="Profesyoneller başlığı" value={c.professional.title} />
          <F name="professional.body" label="Profesyoneller metni" value={c.professional.body} area />
          <F name="newsletter.title" label="Bülten başlığı" value={c.newsletter.title} />
          <F name="newsletter.body" label="Bülten metni" value={c.newsletter.body} />
          <h2>İletişim ve sosyal medya</h2>
          <div className="form-row form-row--2"><F name="contact.email" label="E-posta" value={c.contact.email} /><F name="contact.phone" label="Telefon" value={c.contact.phone} /></div>
          <div className="form-row form-row--2"><F name="contact.address" label="Adres" value={c.contact.address} /><F name="contact.hours" label="Çalışma saatleri" value={c.contact.hours} /></div>
          <F name="social.instagram" label="Instagram adresi (https://...)" value={c.social.instagram} />
          <h2>Kargo</h2>
          <div className="form-row form-row--2"><F name="commerce.shipping_fee" label="Kargo bedeli (TL)" value={kurusToInput(c.commerce.shipping_fee)} /><F name="commerce.free_shipping_threshold" label="Ücretsiz kargo eşiği (TL, boş = yok)" value={kurusToInput(c.commerce.free_shipping_threshold)} /></div>
          <div className="form-row form-row--2"><F name="commerce.shipping_days_min" label="Kargo süresi en az (gün)" value={c.commerce.shipping_days_min} /><F name="commerce.shipping_days_max" label="Kargo süresi en çok (gün)" value={c.commerce.shipping_days_max} /></div>
          <h2>SEO</h2>
          <F name="seo.default_title" label="Varsayılan başlık" value={c.seo.default_title} />
          <F name="seo.default_description" label="Varsayılan açıklama" value={c.seo.default_description} area />
          <button type="submit" className="btn" style={{ justifySelf: "start" }}>Site içeriğini kaydet</button>
        </section>
      </form>

      <div className="panel-grid panel-grid--2" style={{ marginTop: 20 }}>
        <section className="panel">
          <h2>Journal</h2>
          {posts.map((p) => <JournalForm key={p.id} p={p} />)}
          <JournalForm />
        </section>
        <section className="panel">
          <h2>Yasal metinler</h2>
          <p className="small muted">Metin değiştiğinde sürüm numarasını artırın. Siparişlerde müşterinin onayladığı sürüm kayıt altına alınır. Yayına almadan önce hukuki kontrol gereklidir.</p>
          {legal.map((d) => (
            <form key={d.id} action={legalSave} className="admin-form" style={{ borderTop: "1px solid var(--c-line)", paddingTop: 16 }}>
              <input type="hidden" name="id" value={d.id} />
              <div className="form-row form-row--2"><F name="title" label="Başlık" value={d.title} /><F name="version" label={`Yeni sürüm (mevcut: ${d.version})`} value="" /></div>
              <F name="body" label="Metin (paragrafları boş satırla ayırın)" value={d.body.join("\n\n")} area />
              <label className="check"><input type="checkbox" name="is_draft" defaultChecked={d.is_draft} /><span>Taslak (hukuki kontrol tamamlanmadı)</span></label>
              <button className="btn btn--secondary btn--small" type="submit" style={{ justifySelf: "start" }}>Yeni sürümü kaydet</button>
            </form>
          ))}
        </section>
      </div>
    </AdminShell>
  );
}
