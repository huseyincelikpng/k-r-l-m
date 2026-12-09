"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { NavLink } from "@/lib/content";

export function NavLinks({ items }: { items: NavLink[] }) {
  const pathname = usePathname();
  return (
    <nav className="site-nav" aria-label="Ana menü">
      {items.map((n) => {
        const active = pathname === n.href || (n.href !== "/" && pathname.startsWith(n.href));
        return (
          <Link key={n.href} href={n.href} aria-current={active ? "page" : undefined}>
            {n.label}
          </Link>
        );
      })}
    </nav>
  );
}
