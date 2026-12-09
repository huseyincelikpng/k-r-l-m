import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { getJournalPost, getJournalPosts } from "@/lib/catalog";
import { Breadcrumb } from "@/components/layout/PageHead";
import { MediaImage } from "@/components/ui/Media";
import { formatDate } from "@/lib/format";
import { JsonLd, articleSchema, pageMeta } from "@/lib/seo";

export async function generateStaticParams() {
  return (await getJournalPosts()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const post = await getJournalPost((await params).slug);
  if (!post) return {};
  return pageMeta({ title: post.title, description: post.excerpt, path: `/journal/${post.slug}`, type: "article" });
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const post = await getJournalPost((await params).slug);
  if (!post) notFound();
  const others = (await getJournalPosts()).filter((p) => p.id !== post.id).slice(0, 2);
  return (
    <article>
      <header className="container page-head article-head">
        <Breadcrumb items={[{ name: "Ana sayfa", path: "/" }, { name: "Journal", path: "/journal" }, { name: post.title, path: `/journal/${post.slug}` }]} />
        <p className="eyebrow" style={{ marginTop: 32 }}>{post.category} · <time dateTime={post.published_at ?? undefined}>{formatDate(post.published_at)}</time></p>
        <h1 className="display-l page-head__title">{post.title}</h1>
        <p className="lede muted page-head__lede">{post.excerpt}</p>
      </header>
      <div className="container article-cover">
        <div className="media"><MediaImage src={post.cover} alt="" kind="in_situ" priority sizes="100vw" slot="article" showConceptTag /></div>
      </div>
      <div className="container g12 section">
        <div className="prose" style={{ gridColumn: "3 / span 8" }}>
          {post.body.map((para, i) =>
            para.startsWith("## ") ? <h2 key={i}>{para.slice(3)}</h2> : <p key={i}>{para}</p>,
          )}
          <p className="small muted">— {post.author}</p>
        </div>
      </div>
      {others.length > 0 && (
        <aside className="container rule" style={{ paddingBlock: "var(--space-8) var(--section)" }} aria-label="Diğer yazılar">
          <p className="eyebrow" style={{ marginBottom: 24 }}>Diğer yazılar</p>
          <ul className="stack">
            {others.map((p) => (
              <li key={p.id}><Link href={`/journal/${p.slug}`} className="display-s link--quiet link">{p.title}</Link></li>
            ))}
          </ul>
        </aside>
      )}
      <JsonLd data={articleSchema(post)} />
    </article>
  );
}
