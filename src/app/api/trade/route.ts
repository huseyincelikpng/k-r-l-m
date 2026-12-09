import { tradeSchema } from "@/lib/validation";
import { fail, guard, handleError, json, zodFieldErrors } from "@/lib/server/api";
import { getStore, newId, nowIso } from "@/lib/data/store";
import { hasWritableBackend } from "@/config/env";
import { saveUpload, UploadError } from "@/lib/server/files";
import { notifyStudio } from "@/lib/notify";

/**
 * Profesyonel / özel tasarım talebi. Otomatik fiyat üretilmez; teklif yönetici tarafından verilir.
 * İsteğe bağlı referans dosyası tür, boyut ve içerik imzasıyla doğrulanır ve özel depoya yazılır.
 */
export async function POST(req: Request) {
  const blocked = guard(req, "trade", 5, 10 * 60_000);
  if (blocked) return blocked;
  try {
    const form = await req.formData();
    const raw = Object.fromEntries([...form.entries()].filter(([, v]) => typeof v === "string"));
    const parsed = tradeSchema.safeParse({ ...raw, kvkk: raw.kvkk === "on" || raw.kvkk === "true" });
    if (!parsed.success) return fail("Lütfen işaretli alanları kontrol edin.", 422, zodFieldErrors(parsed.error));
    if (!hasWritableBackend()) return fail("Form şu anda kayıt alamıyor; lütfen daha sonra tekrar deneyin.", 503);

    let file_path: string | null = null;
    const file = form.get("file");
    if (file instanceof File && file.size > 0) {
      try {
        file_path = (await saveUpload("trade-uploads", file)).storage_path;
      } catch (e) {
        if (e instanceof UploadError) return fail(e.message, 422, { file: e.message });
        throw e;
      }
    }
    const d = parsed.data;
    const row = {
      id: newId(),
      kind: d.kind,
      name: d.name,
      company: d.company,
      email: d.email,
      phone: d.phone,
      project_type: d.project_type,
      products: d.products,
      quantity: d.quantity,
      message: d.message,
      file_path,
      status: "new" as const,
      quote_amount: null,
      admin_note: "",
      created_at: nowIso(),
    };
    await getStore().insert("trade_requests", row);
    await notifyStudio(`Yeni ${d.kind === "custom" ? "özel tasarım" : "profesyonel"} talebi`, `${d.company || d.name} — ${d.project_type}. Yönetim panelinden görüntüleyin.`, row.id).catch(() => null);
    return json({ ok: true, message: "Talebiniz alındı. Stüdyo, projenizi inceledikten sonra size teklifle dönecek." });
  } catch (e) {
    return handleError("trade", e);
  }
}
