import { PageHead } from "@/components/layout/PageHead";
import { CartPageClient } from "@/components/cart/CartPageClient";

export const metadata = { title: "Alışveriş çantası", robots: { index: false } };

export default function CartPage() {
  return (
    <>
      <PageHead eyebrow="Bag" title="Alışveriş çantası" size="m" />
      <section className="container" style={{ paddingBottom: "var(--section)" }}>
        <CartPageClient />
      </section>
    </>
  );
}
