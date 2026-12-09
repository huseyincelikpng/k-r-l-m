import "server-only";
import type { TableMap, TableName } from "@/lib/types";
import { isSupabaseConfigured } from "@/config/env";
import { LocalStore } from "./local-store";
import { SupabaseStore } from "./supabase-store";

export interface ListOptions<T> {
  eq?: Partial<Record<keyof T & string, unknown>>;
  in?: { column: keyof T & string; values: unknown[] };
  order?: { column: keyof T & string; ascending?: boolean };
  limit?: number;
}

/**
 * Tek veri erişim arayüzü. Supabase yapılandırıldıysa PostgreSQL, aksi halde
 * yerel JSON geliştirme deposu kullanılır. Tüm yazma işlemleri sunucu tarafında,
 * doğrulama ve yetkilendirmeden SONRA bu arayüz üzerinden yapılır.
 */
export interface DataStore {
  readonly kind: "supabase" | "local";
  readonly writable: boolean;
  list<K extends TableName>(table: K, opts?: ListOptions<TableMap[K]>): Promise<TableMap[K][]>;
  get<K extends TableName>(table: K, id: string): Promise<TableMap[K] | null>;
  findOne<K extends TableName>(table: K, eq: Partial<TableMap[K]>): Promise<TableMap[K] | null>;
  insert<K extends TableName>(table: K, row: TableMap[K]): Promise<TableMap[K]>;
  update<K extends TableName>(table: K, id: string, patch: Partial<TableMap[K]>): Promise<TableMap[K]>;
  remove<K extends TableName>(table: K, id: string): Promise<void>;
  /** site_settings gibi anahtar/değer tabloları için */
  getSetting(key: string): Promise<unknown>;
  setSetting(key: string, value: unknown): Promise<void>;
  /** Sıralı belge numarası: KRL-2026-000001 / URT-2026-000001 */
  nextNumber(kind: "order" | "production", prefix: string): Promise<string>;
}

let instance: DataStore | null = null;

export function getStore(): DataStore {
  if (!instance) instance = isSupabaseConfigured() ? new SupabaseStore() : new LocalStore();
  return instance;
}

export class BackendUnavailableError extends Error {
  constructor(message = "Bu işlem için güvenli bir veritabanı bağlantısı gerekiyor. Lütfen daha sonra tekrar deneyin.") {
    super(message);
    this.name = "BackendUnavailableError";
  }
}

export const newId = () => crypto.randomUUID();
export const nowIso = () => new Date().toISOString();
