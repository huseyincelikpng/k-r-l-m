import "server-only";
import fs from "node:fs/promises";
import path from "node:path";
import { isSupabaseConfigured, canWriteLocalStore } from "@/config/env";
import { getServiceClient } from "@/lib/supabase/server";
import { BackendUnavailableError, newId } from "@/lib/data/store";

/**
 * Özel dosya depolama. Dosyalar asla herkese açık klasöre yazılmaz:
 * - Supabase: özel (private) bucket'lar — "trade-uploads", "production-files"
 * - Yerel geliştirme: .data/uploads/<bucket>/ (git'e girmez)
 * İndirme yalnızca yetki kontrollü rotalardan yapılır (ör. /api/admin/files/[id]).
 */
export type Bucket = "trade-uploads" | "production-files";

const RULES: Record<Bucket, { maxBytes: number; types: Record<string, { ext: string; magic?: number[] }> }> = {
  "trade-uploads": {
    maxBytes: 10 * 1024 * 1024,
    types: {
      "application/pdf": { ext: "pdf", magic: [0x25, 0x50, 0x44, 0x46] },
      "image/jpeg": { ext: "jpg", magic: [0xff, 0xd8, 0xff] },
      "image/png": { ext: "png", magic: [0x89, 0x50, 0x4e, 0x47] },
      "image/webp": { ext: "webp", magic: [0x52, 0x49, 0x46, 0x46] },
    },
  },
  "production-files": {
    maxBytes: 25 * 1024 * 1024,
    types: {
      "application/pdf": { ext: "pdf", magic: [0x25, 0x50, 0x44, 0x46] },
      "image/svg+xml": { ext: "svg" },
      "application/dxf": { ext: "dxf" },
      "image/vnd.dxf": { ext: "dxf" },
      "application/octet-stream": { ext: "dxf" }, // birçok tarayıcı DXF'i böyle gönderir; uzantı ayrıca kontrol edilir
      "image/png": { ext: "png", magic: [0x89, 0x50, 0x4e, 0x47] },
    },
  },
};

export class UploadError extends Error {}

export async function validateUpload(bucket: Bucket, file: File): Promise<{ bytes: Buffer; ext: string; mime: string }> {
  const rule = RULES[bucket];
  if (file.size === 0) throw new UploadError("Dosya boş.");
  if (file.size > rule.maxBytes) throw new UploadError(`Dosya en fazla ${Math.round(rule.maxBytes / 1024 / 1024)} MB olabilir.`);
  const spec = rule.types[file.type];
  const nameExt = path.extname(file.name).slice(1).toLowerCase();
  if (!spec) throw new UploadError("Bu dosya türü kabul edilmiyor.");
  if (file.type === "application/octet-stream" && nameExt !== "dxf") throw new UploadError("Bu dosya türü kabul edilmiyor.");
  const bytes = Buffer.from(await file.arrayBuffer());
  if (spec.magic && !spec.magic.every((b, i) => bytes[i] === b)) throw new UploadError("Dosya içeriği türüyle uyuşmuyor.");
  return { bytes, ext: spec.ext, mime: file.type };
}

export async function saveUpload(bucket: Bucket, file: File) {
  const { bytes, ext, mime } = await validateUpload(bucket, file);
  const key = `${new Date().toISOString().slice(0, 7)}/${newId()}.${ext}`;
  if (isSupabaseConfigured()) {
    const { error } = await getServiceClient().storage.from(bucket).upload(key, bytes, { contentType: mime, upsert: false });
    if (error) throw new Error(`Depolama hatası: ${error.message}`);
  } else if (canWriteLocalStore()) {
    const full = path.join(process.cwd(), ".data", "uploads", bucket, key);
    await fs.mkdir(path.dirname(full), { recursive: true });
    await fs.writeFile(full, bytes);
  } else {
    throw new BackendUnavailableError("Dosya yükleme için güvenli depolama henüz bağlı değil.");
  }
  return { storage_path: `${bucket}/${key}`, mime, size: bytes.length };
}

export async function readUpload(storagePath: string): Promise<Buffer> {
  const [bucket, ...rest] = storagePath.split("/");
  const key = rest.join("/");
  if (!["trade-uploads", "production-files"].includes(bucket) || key.includes("..")) throw new Error("Geçersiz yol");
  if (isSupabaseConfigured()) {
    const { data, error } = await getServiceClient().storage.from(bucket).download(key);
    if (error || !data) throw new Error("Dosya bulunamadı");
    return Buffer.from(await data.arrayBuffer());
  }
  return fs.readFile(path.join(process.cwd(), ".data", "uploads", bucket, key));
}
