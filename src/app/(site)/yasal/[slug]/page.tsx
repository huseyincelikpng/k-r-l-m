import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { PageHead } from "@/components/layout/PageHead";
import { LegalBody } from "@/components/layout/LegalBody";
import { getLegalDoc, getLegalDocs } from "@/lib/catalog";
import { pageMeta } from "@/lib/seo";

export async function generateStaticParams() {
  return (await getLegalDocs()).map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const doc = await getLegalDoc((await params).slug);
  if (!doc) return {};
  return { ...pageMeta({ title: doc.title, description: `${doc.title} — KIRILIM STUDIO`, path: `/yasal/${doc.slug}` }), robots: doc.is_draft ? { index: false } : undefined };
}

export default async function LegalPage({ params }: { params: Promise<{ slug: string }> }) {
  const doc = await getLegalDoc((await params).slug);
  if (!doc) notFound();
  return (
    <>
      <PageHead crumbs={[{ name: "Yasal", path: "/yasal/satici-bilgileri" }, { name: doc.title, path: `/yasal/${doc.slug}` }]} title={doc.title} size="m" />
      <section className="container" style={{ paddingBottom: "var(--section)" }}><LegalBody doc={doc} /></section>
    </>
  );
}
