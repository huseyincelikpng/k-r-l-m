// Demo seed verisini SQL'e çevirir: npm run db:seed-sql  →  supabase/seed.sql
// Kaynak: src/lib/data/seed-*.ts (tek kaynak; yerel geliştirme deposu da aynı veriyi kullanır)
import fs from "node:fs";
import { seedCategories, seedCollections, seedCosts, seedImages, seedProducts, seedSuppliers, seedVariants } from "../src/lib/data/seed-catalog.ts";
import { seedJournal, seedLegal } from "../src/lib/data/seed-editorial.ts";
import { defaultSiteContent } from "../src/lib/content.ts";

const lit = (v: unknown): string => {
  if (v === null || v === undefined) return "null";
  if (typeof v === "number" || typeof v === "boolean") return String(v);
  if (typeof v === "object") return `'${JSON.stringify(v).replace(/'/g, "''")}'::jsonb`;
  return `'${String(v).replace(/'/g, "''")}'`;
};
const textArray = (a: string[]) => `array[${a.map((s) => `'${s.replace(/'/g, "''")}'`).join(",")}]::text[]`;

function insert(table: string, rows: Record<string, unknown>[], arrays: string[] = []) {
  if (!rows.length) return "";
  const cols = Object.keys(rows[0]);
  const values = rows
    .map((r) => `(${cols.map((c) => (arrays.includes(c) ? textArray(r[c] as string[]) : lit(r[c]))).join(", ")})`)
    .join(",\n  ");
  return `insert into public.${table} (${cols.join(", ")}) values\n  ${values}\non conflict do nothing;\n\n`;
}

let sql = "-- OTOMATİK ÜRETİLDİ: scripts/generate-seed-sql.mts — elle düzenlemeyin.\n-- DEMO VERİ: gerçek prototip onayından sonra güncellenecektir.\n\n";
sql += insert("collections", seedCollections as never);
sql += insert("categories", seedCategories as never);
sql += insert("products", seedProducts as never);
sql += insert("product_costs", seedCosts as never);
sql += insert("product_variants", seedVariants as never);
sql += insert("product_images", seedImages as never);
sql += insert("suppliers", seedSuppliers as never, ["methods", "materials"]);
sql += insert("journal_posts", seedJournal as never);
sql += insert("legal_documents", seedLegal as never);
sql += `insert into public.site_settings (key, value) values ('site', ${lit(defaultSiteContent)}) on conflict (key) do nothing;\n`;
fs.writeFileSync("supabase/seed.sql", sql);
console.log(`supabase/seed.sql yazıldı (${(sql.length / 1024).toFixed(1)} KB)`);
