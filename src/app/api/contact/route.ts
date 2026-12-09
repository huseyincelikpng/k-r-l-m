import { contactSchema } from "@/lib/validation";
import { fail, guard, handleError, json, zodFieldErrors } from "@/lib/server/api";
import { getStore, newId, nowIso } from "@/lib/data/store";
import { hasWritableBackend } from "@/config/env";
import { notifyStudio } from "@/lib/notify";

export async function POST(req: Request) {
  const blocked = guard(req, "contact", 5, 10 * 60_000);
  if (blocked) return blocked;
  try {
    const parsed = contactSchema.safeParse(await req.json().catch(() => ({})));
    if (!parsed.success) return fail("Lütfen işaretli alanları kontrol edin.", 422, zodFieldErrors(parsed.error));
    if (!hasWritableBackend()) return fail("Form şu anda kayıt alamıyor; lütfen daha sonra tekrar deneyin.", 503);
    const d = parsed.data;
    const row = { id: newId(), name: d.name, email: d.email, subject: d.subject, message: d.message, status: "new" as const, created_at: nowIso() };
    await getStore().insert("contact_requests", row);
    await notifyStudio(`Yeni mesaj: ${d.subject}`, `${d.name} bir mesaj gönderdi. Yönetim panelinden görüntüleyin.`, row.id).catch(() => null);
    return json({ ok: true, message: "Mesajınız stüdyoya ulaştı. En kısa sürede e-posta ile yanıt vereceğiz." });
  } catch (e) {
    return handleError("contact", e);
  }
}
