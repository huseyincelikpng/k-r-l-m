import Link from "next/link";
import { JsonLd, breadcrumbSchema } from "@/lib/seo";

export function Breadcrumb({ items }: { items: { name: string; path: string }[] }) {
  return (
    <nav className="breadcrumb" aria-label="Sayfa konumu">
      <ol>
        {items.map((it, i) => (
          <li key={it.path}>
            {i === items.length - 1 ? <span aria-current="page">{it.name}</span> : <Link href={it.path}>{it.name}</Link>}
          </li>
        ))}
      </ol>
      <JsonLd data={breadcrumbSchema(items)} />
    </nav>
  );
}

export function PageHead({
  eyebrow,
  title,
  lede,
  crumbs,
  size = "l",
}: {
  eyebrow?: string;
  title: string;
  lede?: string;
  crumbs?: { name: string; path: string }[];
  size?: "l" | "m";
}) {
  return (
    <header className="page-head container">
      {crumbs && <Breadcrumb items={[{ name: "Ana sayfa", path: "/" }, ...crumbs]} />}
      {eyebrow && <p className="eyebrow" style={{ marginTop: crumbs ? 32 : 0 }}>{eyebrow}</p>}
      <h1 className={`page-head__title ${size === "l" ? "display-l" : "display-m"}`} style={{ maxWidth: "16ch" }}>{title}</h1>
      {lede && <p className="page-head__lede lede muted">{lede}</p>}
    </header>
  );
}
