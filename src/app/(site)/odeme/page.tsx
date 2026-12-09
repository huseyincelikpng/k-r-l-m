import { PageHead } from "@/components/layout/PageHead";
import { CheckoutForm } from "@/components/cart/CheckoutForm";
import { getLegalDocs } from "@/lib/catalog";
import { env, hasWritableBackend } from "@/config/env";
import { getPaymentProvider } from "@/lib/payments";

export const metadata = { title: "Ödeme", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const docs = await getLegalDocs();
  const legal = ["on-bilgilendirme-formu", "mesafeli-satis-sozlesmesi"]
    .map((s) => docs.find((d) => d.slug === s))
    .filter((d): d is NonNullable<typeof d> => !!d)
    .map((d) => ({ slug: d.slug, title: d.title, version: d.version, body: d.body }));
  return (
    <>
      <PageHead eyebrow="Checkout" title="Ödeme" size="m" />
      <section className="container">
        <CheckoutForm legal={legal} paymentMode={getPaymentProvider().id} demoMode={env.demoMode} backendReady={hasWritableBackend()} />
      </section>
    </>
  );
}
