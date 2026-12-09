import "server-only";
import type { TableMap, TableName } from "@/lib/types";
import { getServiceClient } from "@/lib/supabase/server";
import type { DataStore, ListOptions } from "./store";

/**
 * PostgreSQL (Supabase) deposu. Servis rolü anahtarı ile çalışır ve RLS'yi atlar;
 * bu nedenle YALNIZCA sunucu kodundan, yetki kontrolü yapılmış işlemlerde çağrılır.
 * İstemci tarafı doğrudan erişimler RLS politikalarıyla sınırlandırılmıştır (supabase/migrations).
 */
export class SupabaseStore implements DataStore {
  readonly kind = "supabase" as const;
  readonly writable = true;

  private get db() {
    return getServiceClient();
  }

  async list<K extends TableName>(table: K, opts: ListOptions<TableMap[K]> = {}) {
    let q = this.db.from(table).select("*");
    if (opts.eq) for (const [k, v] of Object.entries(opts.eq)) q = v === null ? q.is(k, null) : q.eq(k, v as never);
    if (opts.in) q = q.in(opts.in.column, opts.in.values as never[]);
    if (opts.order) q = q.order(opts.order.column, { ascending: opts.order.ascending ?? true });
    if (opts.limit) q = q.limit(opts.limit);
    const { data, error } = await q;
    if (error) throw new Error(`[db] ${table}.list: ${error.message}`);
    return (data ?? []) as TableMap[K][];
  }

  async get<K extends TableName>(table: K, id: string) {
    const { data, error } = await this.db.from(table).select("*").eq("id", id).maybeSingle();
    if (error) throw new Error(`[db] ${table}.get: ${error.message}`);
    return (data ?? null) as TableMap[K] | null;
  }

  async findOne<K extends TableName>(table: K, eq: Partial<TableMap[K]>) {
    const rows = await this.list(table, { eq: eq as ListOptions<TableMap[K]>["eq"], limit: 1 });
    return rows[0] ?? null;
  }

  async insert<K extends TableName>(table: K, row: TableMap[K]) {
    const { data, error } = await this.db.from(table).insert(row as never).select("*").single();
    if (error) throw new Error(`[db] ${table}.insert: ${error.message}`);
    return data as TableMap[K];
  }

  async update<K extends TableName>(table: K, id: string, patch: Partial<TableMap[K]>) {
    const { data, error } = await this.db.from(table).update(patch as never).eq("id", id).select("*").single();
    if (error) throw new Error(`[db] ${table}.update: ${error.message}`);
    return data as TableMap[K];
  }

  async remove<K extends TableName>(table: K, id: string) {
    const { error } = await this.db.from(table).delete().eq("id", id);
    if (error) throw new Error(`[db] ${table}.remove: ${error.message}`);
  }

  async getSetting(key: string) {
    const { data, error } = await this.db.from("site_settings").select("value").eq("key", key).maybeSingle();
    if (error) throw new Error(`[db] site_settings.get: ${error.message}`);
    return data?.value ?? null;
  }

  async setSetting(key: string, value: unknown) {
    const { error } = await this.db.from("site_settings").upsert({ key, value } as never);
    if (error) throw new Error(`[db] site_settings.set: ${error.message}`);
  }

  async nextNumber(kind: "order" | "production", prefix: string) {
    // Veritabanındaki sequence ile yarış koşulu olmadan numara üretir (bkz. migration: next_doc_number)
    const { data, error } = await this.db.rpc("next_doc_number", { p_kind: kind, p_prefix: prefix });
    if (error) throw new Error(`[db] next_doc_number: ${error.message}`);
    return data as string;
  }
}
