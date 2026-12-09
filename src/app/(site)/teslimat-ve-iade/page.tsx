import { notFound } from "next/navigation";
import { PageHead } from "@/components/layout/PageHead";
import { LegalBody } from "@/components/layout/LegalBody";
import { getLegalDoc } from "@/lib/catalog";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: "Teslimat ve iade", description: "Teslimat süreleri, hasarlı teslimat, cayma hakkı ve iade koşulları.", path: "/teslimat-ve-iade" });

export default async function ShippingPage() {
  const doc = await getLegalDoc("teslimat-ve-iade");
  if (!doc) notFound();
  return (
    <>
      <PageHead crumbs={[{ name: "Teslimat ve iade", path: "/teslimat-ve-iade" }]} eyebrow="Shipping & returns" title="Teslimat ve iade" />
      <section className="container" style={{ paddingBottom: "var(--section)" }}><LegalBody doc={doc} /></section>
    </>
  );
}
