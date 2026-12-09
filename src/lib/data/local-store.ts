import "server-only";
import fs from "node:fs";
import path from "node:path";
import type { TableMap, TableName } from "@/lib/types";
import { canWriteLocalStore } from "@/config/env";
import { buildSeed, type SeedDb } from "./seed";
import type { DataStore, ListOptions } from "./store";
import { BackendUnavailableError } from "./store";

/**
 * Yerel geliştirme deposu: .data/dev-store.json
 * - Geliştirmede okunur/yazılır; böylece yönetici paneli ve sipariş akışı Supabase olmadan denenebilir.
 * - production'da yalnızca seed verisi bellekten OKUNUR; yazma denemeleri BackendUnavailableError fırlatır.
 *   (Sunucusuz barındırmada dosya sistemi kalıcı değildir; gerçek veri asla buraya yazılmamalıdır.)
 */
const DATA_DIR = path.join(process.cwd(), ".data");
const FILE = path.join(DATA_DIR, "dev-store.json");

type Row = Record<string, unknown>;

export class LocalStore implements DataStore {
  readonly kind = "local" as const;
  readonly writable = canWriteLocalStore();
  private db: SeedDb | null = null;

  private load(): SeedDb {
    if (this.writable) {
      // Geliştirmede her okumada dosyadan oku: başka bir istek/HMR tarafından değişmiş olabilir.
      try {
        if (fs.existsSync(FILE)) {
          const parsed = JSON.parse(fs.readFileSync(FILE, "utf8")) as Partial<SeedDb>;
          const seed = buildSeed();
          // Şemaya sonradan eklenen tablolar için seed'den tamamla
          this.db = { ...seed, ...parsed } as SeedDb;
          return this.db;
        }
      } catch {
        // bozuk dosya: aşağıda seed ile yeniden oluşturulur
      }
      this.db = buildSeed();
      this.persist();
      return this.db;
    }
    if (!this.db) this.db = buildSeed();
    return this.db;
  }

  private persist() {
    if (!this.writable || !this.db) return;
    fs.mkdirSync(DATA_DIR, { recursive: true });
    const tmp = `${FILE}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(this.db, null, 2), "utf8");
    fs.renameSync(tmp, FILE);
  }

  private assertWritable() {
    if (!this.writable) throw new BackendUnavailableError();
  }

  private rows<K extends TableName>(table: K): TableMap[K][] {
    return this.load()[table] as unknown as TableMap[K][];
  }

  async list<K extends TableName>(table: K, opts: ListOptions<TableMap[K]> = {}) {
    let rows = this.rows(table).slice() as unknown as Row[];
    if (opts.eq) {
      for (const [k, val] of Object.entries(opts.eq)) rows = rows.filter((r) => r[k] === val);
    }
    if (opts.in) {
      const { column, values } = opts.in;
      rows = rows.filter((r) => values.includes(r[column]));
    }
    if (opts.order) {
      const { column, ascending = true } = opts.order;
      rows.sort((a, b) => {
        const av = a[column] as string | number;
        const bv = b[column] as string | number;
        if (av === bv) return 0;
        if (av === null || av === undefined) return 1;
        if (bv === null || bv === undefined) return -1;
        return (av > bv ? 1 : -1) * (ascending ? 1 : -1);
      });
    }
    if (opts.limit) rows = rows.slice(0, opts.limit);
    return structuredClone(rows) as unknown as TableMap[K][];
  }

  async get<K extends TableName>(table: K, id: string) {
    const row = (this.rows(table) as unknown as Row[]).find((r) => r.id === id);
    return row ? (structuredClone(row) as unknown as TableMap[K]) : null;
  }

  async findOne<K extends TableName>(table: K, eq: Partial<TableMap[K]>) {
    const rows = await this.list(table, { eq: eq as ListOptions<TableMap[K]>["eq"], limit: 1 });
    return rows[0] ?? null;
  }

  async insert<K extends TableName>(table: K, row: TableMap[K]) {
    this.assertWritable();
    const rows = this.rows(table) as unknown as Row[];
    const r = row as unknown as Row;
    if (r.id && rows.some((x) => x.id === r.id)) throw new Error(`Duplicate id in ${table}`);
    rows.push(structuredClone(r));
    this.persist();
    return structuredClone(row);
  }

  async update<K extends TableName>(table: K, id: string, patch: Partial<TableMap[K]>) {
    this.assertWritable();
    const rows = this.rows(table) as unknown as Row[];
    const idx = rows.findIndex((r) => r.id === id);
    if (idx === -1) throw new Error(`${table}/${id} bulunamadı`);
    rows[idx] = { ...rows[idx], ...structuredClone(patch as Row), id };
    this.persist();
    return structuredClone(rows[idx]) as unknown as TableMap[K];
  }

  async remove<K extends TableName>(table: K, id: string) {
    this.assertWritable();
    const db = this.load();
    (db[table] as unknown as Row[]) = (db[table] as unknown as Row[]).filter((r) => r.id !== id);
    this.persist();
  }

  async getSetting(key: string) {
    return (this.rows("site_settings") as unknown as Row[]).find((r) => r.key === key)?.value ?? null;
  }

  async setSetting(key: string, value: unknown) {
    this.assertWritable();
    const rows = this.rows("site_settings") as unknown as Row[];
    const existing = rows.find((r) => r.key === key);
    if (existing) existing.value = structuredClone(value);
    else rows.push({ key, value: structuredClone(value) });
    this.persist();
  }

  async nextNumber(kind: "order" | "production", prefix: string) {
    this.assertWritable();
    const year = new Date().getFullYear();
    const table = kind === "order" ? "orders" : "production_orders";
    const rows = this.rows(table) as unknown as Row[];
    const max = rows
      .map((r) => String(r.number ?? ""))
      .filter((n) => n.startsWith(`${prefix}-${year}-`))
      .reduce((m, n) => Math.max(m, Number(n.split("-")[2]) || 0), 0);
    return `${prefix}-${year}-${String(max + 1).padStart(6, "0")}`;
  }
}
