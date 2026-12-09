import { getAdminSession } from "@/lib/auth/admin";
import { getStore } from "@/lib/data/store";
import { readUpload } from "@/lib/server/files";
import { audit } from "@/lib/orders/service";

/**
 * Özel dosya indirme — yalnızca yönetici. Dosyalar her zaman "attachment" olarak indirilir
 * (SVG gibi aktif içerikli dosyaların tarayıcıda çalıştırılmasını önlemek için).
 * ?type=trade ile talep ekleri, aksi halde üretim dosyaları.
 */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const admin = await getAdminSession();
  if (!admin) return new Response("Yetkisiz", { status: 401 });
  const { id } = await params;
  const store = getStore();
  const type = new URL(req.url).searchParams.get("type");
  let path: string | null = null;
  let filename = "dosya";
  let mime = "application/octet-stream";
  if (type === "trade") {
    const r = await store.get("trade_requests", id);
    path = r?.file_path ?? null;
    filename = path?.split("/").pop() ?? filename;
  } else {
    const f = await store.get("production_files", id);
    if (f) {
      path = f.storage_path;
      filename = f.filename;
      mime = f.mime;
    }
  }
  if (!path) return new Response("Bulunamadı", { status: 404 });
  try {
    const bytes = await readUpload(path);
    await audit(admin.email, "file.download", type === "trade" ? "trade_request" : "production_file", id);
    return new Response(new Uint8Array(bytes), {
      headers: {
        "Content-Type": mime,
        "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(filename)}`,
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "private, no-store",
        "Content-Security-Policy": "default-src 'none'; sandbox",
      },
    });
  } catch {
    return new Response("Bulunamadı", { status: 404 });
  }
}
