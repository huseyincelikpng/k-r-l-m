import Link from "next/link";
import { PageHead } from "@/components/layout/PageHead";
import { MediaImage } from "@/components/ui/Media";
import { getJournalPosts } from "@/lib/catalog";
import { formatDate } from "@/lib/format";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: "Journal", description: "Malzeme, tasarım, mimari ve yeni koleksiyonlar üzerine stüdyo notları.", path: "/journal" });

export default async function JournalPage() {
  const posts = await getJournalPosts();
  return (
    <>
      <PageHead crumbs={[{ name: "Journal", path: "/journal" }]} eyebrow="Journal" title="Tasarım günlüğü" lede="Malzeme numuneleri, eskizler, atölye notları ve yeni koleksiyonlar." />
      <section className="container" style={{ paddingBottom: "var(--section)" }}>
        {posts.length === 0 ? (
          <p className="muted">Henüz yayımlanmış yazı yok.</p>
        ) : (
          <div className="journal-grid">
            {posts.map((p, i) => (
              <Link key={p.id} href={`/journal/${p.slug}`} className={`journal-card reveal ${i === 0 ? "journal-card--lead" : ""}`}>
                <div className="media"><MediaImage src={p.cover} alt="" sizes={i === 0 ? "50vw" : "25vw"} slot={`jl-${p.id}`} /></div>
                <p className="eyebrow">{p.category} · {formatDate(p.published_at)}</p>
                <h2 className="journal-card__title">{p.title}</h2>
                <p className="muted small">{p.excerpt}</p>
              </Link>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
