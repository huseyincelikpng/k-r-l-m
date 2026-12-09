import { newsletterSchema } from "@/lib/validation";
import { fail, guard, handleError, json, zodFieldErrors } from "@/lib/server/api";
import { getStore, newId, nowIso } from "@/lib/data/store";
import { hasWritableBackend } from "@/config/env";
import { getContent } from "@/lib/catalog";
import { clientIp, hashIp } from "@/lib/server/security";

/** Bülten aboneliği — yalnızca açık ve ayrı pazarlama izniyle. İzin kaydı sürümüyle saklanır. */
export async function POST(req: Request) {
  const blocked = guard(req, "newsletter", 5, 10 * 60_000);
  if (blocked) return blocked;
  try {
    const parsed = newsletterSchema.safeParse(await req.json().catch(() => ({})));
    if (!parsed.success) return fail("Lütfen işaretli alanları kontrol edin.", 422, zodFieldErrors(parsed.error));
    if (!hasWritableBackend()) return fail("Abonelik şu anda alınamıyor; lütfen daha sonra tekrar deneyin.", 503);
    const store = getStore();
    const { email } = parsed.data;
    const content = await getContent();
    const existing = await store.findOne("newsletter_subscribers", { email });
    if (existing) {
      if (existing.status !== "subscribed") await store.update("newsletter_subscribers", existing.id, { status: "subscribed", consent_text_version: content.newsletter.consent_version });
    } else {
      await store.insert("newsletter_subscribers", { id: newId(), email, status: "subscribed", consent_text_version: content.newsletter.consent_version, created_at: nowIso() });
    }
    await store.insert("consent_records", {
      id: newId(),
      email,
      order_id: null,
      kind: "marketing",
      document_version: content.newsletter.consent_version,
      granted: true,
      source: `newsletter:${hashIp(clientIp(req.headers))}`,
      created_at: nowIso(),
    });
    return json({ ok: true, message: "Teşekkürler. Aboneliğiniz kaydedildi." });
  } catch (e) {
    return handleError("newsletter", e);
  }
}
