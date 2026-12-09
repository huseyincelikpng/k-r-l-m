import Link from "next/link";
import { getCollections, getContent, getJournalPosts, getProductCards } from "@/lib/catalog";
import { ProductCard } from "@/components/product/ProductCard";
import { MediaImage } from "@/components/ui/Media";
import { NewsletterForm } from "@/components/forms/NewsletterForm";
import { ArrowRight } from "@/components/ui/Icons";
import { formatDate } from "@/lib/format";

export default async function HomePage() {
  const [content, cards, collections, posts] = await Promise.all([getContent(), getProductCards(), getCollections(), getJournalPosts()]);
  const selected = cards.filter((c) => c.product.featured).slice(0, 4);
  const collection = collections[0];
  const c = content;

  return (
    <>
      {/* Hero */}
      <section className="hero container" aria-labelledby="hero-title">
        <div className="g12 hero__grid">
          <div className="hero__text">
            <p className="eyebrow">{c.hero.eyebrow}</p>
            <h1 id="hero-title" className="display-hero hero__title">{c.hero.title}</h1>
            <p className="lede">{c.hero.subtitle}</p>
            <div className="hero__actions">
              <Link href={c.hero.cta_href} className="btn">{c.hero.cta_label}</Link>
              <Link href="/objeler" className="arrow-link">Tüm objeler <ArrowRight /></Link>
            </div>
          </div>
          <figure className="hero__media">
            <div className="media">
              <MediaImage src={c.hero.image} alt="Isıyla bükülmüş amber akrilik heykelsi obje, traverten zemin üzerinde (konsept görsel)" priority sizes="(min-width: 900px) 60vw, 100vw" slot="hero" showConceptTag />
            </div>
            <figcaption className="caption"><span>FOLD / RF-001</span><span>Amber döküm akrilik</span></figcaption>
          </figure>
        </div>
      </section>

      {/* Selected objects */}
      <section className="section container" aria-labelledby="selected-title" style={{ paddingTop: 0 }}>
        <div className="g12 section-head">
          <h2 id="selected-title" className="display-m section-head__title">{c.selected.title}</h2>
          <div className="section-head__aside">
            <p className="muted">{c.selected.intro}</p>
            <Link href="/objeler" className="arrow-link">Tümünü gör <ArrowRight /></Link>
          </div>
        </div>
        <div className="selected-grid">
          {selected.map((card) => (
            <ProductCard key={card.product.id} card={card} sizes="(min-width: 900px) 25vw, 50vw" />
          ))}
        </div>
      </section>

      {/* Collection feature */}
      {collection && (
        <section className="feature section" aria-labelledby="feature-title">
          <div className="container g12 feature__grid">
            <div className="feature__main reveal">
              <div className="media">
                <MediaImage src={c.collection_feature.image} alt="Katmanlı füme akrilik obje, beton zemin üzerinde (konsept görsel)" sizes="(min-width: 900px) 58vw, 100vw" slot="feature" showConceptTag />
              </div>
            </div>
            <div className="feature__side">
              <div className="reveal">
                <p className="eyebrow">{c.collection_feature.eyebrow} — {collection.code}</p>
                <h2 id="feature-title" className="feature__title">{c.collection_feature.title}</h2>
                <p className="lede" style={{ marginTop: 24 }}>{c.collection_feature.body}</p>
                <p style={{ marginTop: 28 }}>
                  <Link href={`/koleksiyonlar/${collection.slug}`} className="arrow-link">Koleksiyonu keşfet <ArrowRight /></Link>
                </p>
              </div>
              <div className="feature__small reveal">
                <div className="media">
                  <MediaImage src="art:orbit:cobalt:ivory" kind="detail" alt="Kobalt mavisi geçmeli akrilik obje detayı (konsept görsel)" sizes="30vw" slot="feature-small" />
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Material study */}
      <section className="section container" aria-labelledby="material-title">
        <div className="g12 material__grid">
          <div className="material__a reveal">
            <div className="media"><MediaImage src="art:fold:amber:black" kind="detail" alt="Amber akrilik kenarında toplanan ışık (konsept görsel)" sizes="33vw" slot="mat-a" showConceptTag /></div>
          </div>
          <div className="material__b reveal">
            <div className="media"><MediaImage src="art:monolith:smoke:black" kind="detail" alt="Füme akrilik katmanların kenar ritmi (konsept görsel)" sizes="25vw" slot="mat-b" /></div>
          </div>
          <div className="material__text reveal">
            <p className="eyebrow">Material study</p>
            <h2 id="material-title" className="display-m">{c.material_study.title}</h2>
            <p className="muted">{c.material_study.body}</p>
            <ol className="notes">
              {c.material_study.notes.map((n) => <li key={n}>{n}</li>)}
            </ol>
            <Link href="/malzeme-ve-uretim" className="arrow-link">Malzeme ve üretim <ArrowRight /></Link>
          </div>
        </div>
      </section>

      {/* Made to order */}
      <section className="section inverse" aria-labelledby="mto-title">
        <div className="container">
          <div className="g12 mto__grid">
            <div className="mto__title">
              <p className="eyebrow">Made to order</p>
              <h2 id="mto-title" className="display-l" style={{ marginTop: 16, maxWidth: "14ch" }}>{c.made_to_order.title}</h2>
            </div>
            <div className="mto__body">
              <p className="lede">{c.made_to_order.body}</p>
              <Link href="/malzeme-ve-uretim" className="btn btn--secondary" style={{ justifySelf: "start" }}>Üretim süreci</Link>
            </div>
          </div>
          <ol className="steps">
            {c.made_to_order.steps.map((s, i) => (
              <li key={s} className="reveal">
                <span className="steps__n">{String(i + 1).padStart(2, "0")}</span>
                <span className="steps__t">{s}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Studio */}
      <section className="section container" aria-labelledby="studio-title">
        <div className="g12 studio__grid">
          <div className="studio__text reveal">
            <p className="eyebrow">The studio</p>
            <h2 id="studio-title" className="studio__statement">{c.studio.title}</h2>
            <p className="lede muted">{c.studio.body}</p>
            <Link href="/studyo" className="arrow-link" style={{ justifySelf: "start" }}>Stüdyo hakkında <ArrowRight /></Link>
          </div>
          <div className="studio__media reveal">
            <div className="media"><MediaImage src="art:axis:clear:travertine" kind="in_situ" alt="Şeffaf akrilik kitap tutucular bir raf üzerinde (konsept görsel)" sizes="33vw" slot="studio" showConceptTag /></div>
          </div>
        </div>
      </section>

      {/* Journal */}
      {posts.length > 0 && (
        <section className="section container rule" aria-labelledby="journal-title">
          <div className="g12 section-head">
            <h2 id="journal-title" className="display-m section-head__title">Journal</h2>
            <div className="section-head__aside">
              <p className="muted">Malzeme, tasarım, mimari ve yeni koleksiyonlar üzerine notlar.</p>
              <Link href="/journal" className="arrow-link">Tüm yazılar <ArrowRight /></Link>
            </div>
          </div>
          <div className="journal-grid">
            {posts.slice(0, 3).map((p, i) => (
              <Link key={p.id} href={`/journal/${p.slug}`} className={`journal-card reveal ${i === 0 ? "journal-card--lead" : ""}`}>
                <div className="media"><MediaImage src={p.cover} alt="" sizes={i === 0 ? "50vw" : "25vw"} slot={`jh-${p.id}`} /></div>
                <p className="eyebrow">{p.category} · {formatDate(p.published_at)}</p>
                <h3 className="journal-card__title">{p.title}</h3>
                {i === 0 && <p className="muted">{p.excerpt}</p>}
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Professional */}
      <section className="section feature" aria-labelledby="pro-title">
        <div className="container g12 pro__grid">
          <div className="pro__media reveal">
            <div className="media"><MediaImage src="art:spectrum:multi:concrete" kind="in_situ" alt="Çok renkli katmanlı duvar objesi bir mekânda (konsept görsel)" sizes="40vw" slot="pro" showConceptTag /></div>
          </div>
          <div className="pro__text reveal">
            <p className="eyebrow">Trade / Professionals</p>
            <h2 id="pro-title" className="display-m">{c.professional.title}</h2>
            <p className="lede muted">{c.professional.body}</p>
            <Link href="/profesyoneller" className="btn">Proje talebi oluştur</Link>
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="section container" aria-labelledby="nl-title">
        <div className="g12 newsletter__grid">
          <div className="newsletter__text">
            <h2 id="nl-title" className="display-m">{c.newsletter.title}</h2>
            <p className="muted">{c.newsletter.body}</p>
          </div>
          <div className="newsletter__form">
            <NewsletterForm consentText={c.newsletter.consent_text} />
          </div>
        </div>
      </section>
    </>
  );
}
