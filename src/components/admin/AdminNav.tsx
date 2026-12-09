"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const ITEMS = [
  ["/admin", "Dashboard"],
  ["/admin/siparisler", "Siparişler"],
  ["/admin/uretim", "Üretim emirleri"],
  ["/admin/urunler", "Ürünler"],
  ["/admin/ureticiler", "Üreticiler"],
  ["/admin/karlilik", "Kârlılık"],
  ["/admin/talepler", "Talepler"],
  ["/admin/icerik", "İçerik"],
  ["/admin/denetim", "İşlem kayıtları"],
];

export function AdminNav() {
  const p = usePathname();
  return (
    <nav className="admin-nav" aria-label="Yönetim menüsü">
      {ITEMS.map(([href, label]) => {
        const active = href === "/admin" ? p === href : p.startsWith(href);
        return <Link key={href} href={href} aria-current={active ? "page" : undefined}>{label}</Link>;
      })}
    </nav>
  );
}
