import { notFound } from "next/navigation";

/** Eşleşmeyen tüm adresler site düzeni (header/footer) içinde özel 404 sayfasını gösterir. */
export default function CatchAll() {
  notFound();
}
