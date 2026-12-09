"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useStore } from "./StoreProvider";
import { CartTotals } from "./CartLines";
import { TextInput } from "@/components/forms/Field";
import { formatPrice } from "@/lib/format";

type Errors = Record<string, string>;

function AddressFields({ prefix, errors, title }: { prefix: "shipping" | "billing"; errors: Errors; title: string }) {
  const e = (k: string) => errors[`${prefix}.${k}`];
  const id = (k: string) => `${prefix}-${k}`;
  const ac = prefix === "shipping" ? "shipping" : "billing";
  return (
    <fieldset className="fieldset">
      <legend>{title}</legend>
      <div className="form-row form-row--2">
        <TextInput id={id("full_name")} name={`${prefix}.full_name`} label="Ad soyad" autoComplete={`${ac} name`} required error={e("full_name")} />
        <TextInput id={id("phone")} name={`${prefix}.phone`} type="tel" label="Telefon" autoComplete={`${ac} tel`} placeholder="+90 5xx xxx xx xx" required error={e("phone")} />
      </div>
      <TextInput id={id("line1")} name={`${prefix}.line1`} label="Adres" autoComplete={`${ac} address-line1`} required error={e("line1")} />
      <TextInput id={id("line2")} name={`${prefix}.line2`} label="Adres (devam, isteğe bağlı)" autoComplete={`${ac} address-line2`} error={e("line2")} />
      <div className="form-row form-row--3">
        <TextInput id={id("district")} name={`${prefix}.district`} label="İlçe" autoComplete={`${ac} address-level2`} required error={e("district")} />
        <TextInput id={id("city")} name={`${prefix}.city`} label="İl" autoComplete={`${ac} address-level1`} required error={e("city")} />
        <TextInput id={id("postal_code")} name={`${prefix}.postal_code`} label="Posta kodu" inputMode="numeric" autoComplete={`${ac} postal-code`} required error={e("postal_code")} />
      </div>
      {prefix === "billing" && (
        <div className="form-row form-row--2">
          <TextInput id={id("company")} name={`${prefix}.company`} label="Şirket unvanı (kurumsal fatura)" autoComplete="organization" error={e("company")} />
          <TextInput id={id("tax_id")} name={`${prefix}.tax_id`} label="VKN / TCKN (isteğe bağlı)" inputMode="numeric" error={e("tax_id")} />
        </div>
      )}
    </fieldset>
  );
}

function pick(fd: FormData, prefix: string) {
  const out: Record<string, string> = {};
  for (const [k, v] of fd.entries()) if (k.startsWith(`${prefix}.`)) out[k.slice(prefix.length + 1)] = String(v);
  return out;
}

export function CheckoutForm({
  legal,
  paymentMode,
  demoMode,
  backendReady,
}: {
  legal: { slug: string; title: string; version: string; body: string[] }[];
  paymentMode: "manual" | "iyzico";
  demoMode: boolean;
  backendReady: boolean;
}) {
  const router = useRouter();
  const { lines, note, quote, quoteLoading, refreshQuote, clear, hydrated } = useStore();
  const [billingSame, setBillingSame] = useState(true);
  const [errors, setErrors] = useState<Errors>({});
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const idempotencyKey = useMemo(() => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : ""), []);

  useEffect(() => {
    if (hydrated && lines.length === 0 && !loading) router.replace("/sepet");
  }, [hydrated, lines.length, loading, router]);

  if (!hydrated || lines.length === 0) return <p className="muted" aria-busy="true">Yükleniyor…</p>;
  const hasErrors = (quote?.errors.length ?? 0) > 0;

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!quote || hasErrors) return;
    const fd = new FormData(e.currentTarget);
    setLoading(true);
    setErrors({});
    setMessage("");
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: fd.get("email"),
          lines: lines.map(({ productId, variantId, qty }) => ({ productId, variantId, qty })),
          shipping: pick(fd, "shipping"),
          billingSame,
          billing: billingSame ? undefined : pick(fd, "billing"),
          note,
          acceptPreInfo: fd.get("acceptPreInfo") === "on",
          acceptContract: fd.get("acceptContract") === "on",
          acceptKvkk: fd.get("acceptKvkk") === "on",
          marketing: fd.get("marketing") === "on",
          idempotencyKey,
          expectedTotal: quote.total,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrors(json.fieldErrors ?? {});
        setMessage(json.error ?? "Sipariş oluşturulamadı.");
        if (json.fieldErrors?._code === "price_changed" || json.fieldErrors?._code === "cart_invalid") refreshQuote();
        setLoading(false);
        document.getElementById("checkout-status")?.focus();
        return;
      }
      if (json.next === "redirect" && typeof json.url === "string" && json.url.startsWith("https://")) {
        clear();
        window.location.assign(json.url);
        return;
      }
      clear();
      router.push(`/siparis/basarili?no=${encodeURIComponent(json.number)}${json.emailStatus === "sent" ? "&eposta=1" : ""}`);
    } catch {
      setMessage("Bağlantı kurulamadı. Siparişiniz oluşturulmadı; lütfen tekrar deneyin.");
      setLoading(false);
    }
  };

  return (
    <form className="checkout" onSubmit={onSubmit} noValidate>
      <div className="form" style={{ gap: 48 }}>
        {!backendReady && (
          <p className="notice notice--danger">Sipariş sistemi henüz güvenli bir veritabanına bağlı olmadığı için şu anda sipariş alınamıyor.</p>
        )}
        {demoMode && (
          <p className="notice notice--amber small">Geliştirme sürümü: verilen siparişler TEST olarak kaydedilir, ödeme alınmaz ve üretime gönderilmez.</p>
        )}
        <fieldset className="fieldset">
          <legend>İletişim</legend>
          <TextInput id="email" name="email" type="email" label="E-posta" autoComplete="email" required error={errors.email} hint="Sipariş bilgileri ve ödeme bağlantısı bu adrese iletilir." />
          <p className="small muted">Üye olmadan sipariş veriyorsunuz. <Link href="/hesap" className="link">Hesabınız varsa giriş yapın</Link>.</p>
        </fieldset>
        <AddressFields prefix="shipping" title="Teslimat adresi" errors={errors} />
        <label className="check">
          <input type="checkbox" checked={billingSame} onChange={(e) => setBillingSame(e.target.checked)} />
          <span>Fatura adresim teslimat adresiyle aynı</span>
        </label>
        {!billingSame && <AddressFields prefix="billing" title="Fatura adresi" errors={errors} />}

        <fieldset className="fieldset">
          <legend>Sözleşmeler</legend>
          <div className="accordion">
            {legal.map((d) => (
              <details key={d.slug}>
                <summary>{d.title} <span className="meta muted">v{d.version}</span></summary>
                <div className="accordion__body legal-doc" style={{ maxHeight: 320, overflowY: "auto" }} tabIndex={0}>
                  {d.body.map((p, i) => (p.startsWith("## ") ? <h3 key={i} style={{ fontWeight: 600, marginTop: 16 }}>{p.slice(3)}</h3> : <p key={i}>{p}</p>))}
                </div>
              </details>
            ))}
          </div>
          <label className="check"><input type="checkbox" name="acceptPreInfo" /><span><Link href="/yasal/on-bilgilendirme-formu" className="link" target="_blank">Ön bilgilendirme formunu</Link> okudum ve onaylıyorum.</span></label>
          {errors.acceptPreInfo && <p className="field__error">{errors.acceptPreInfo}</p>}
          <label className="check"><input type="checkbox" name="acceptContract" /><span><Link href="/yasal/mesafeli-satis-sozlesmesi" className="link" target="_blank">Mesafeli satış sözleşmesini</Link> okudum ve onaylıyorum.</span></label>
          {errors.acceptContract && <p className="field__error">{errors.acceptContract}</p>}
          <label className="check"><input type="checkbox" name="acceptKvkk" /><span>Kişisel verilerimin siparişin ifası amacıyla işlenmesine ilişkin <Link href="/yasal/kvkk-aydinlatma-metni" className="link" target="_blank">KVKK aydınlatma metnini</Link> okudum.</span></label>
          {errors.acceptKvkk && <p className="field__error">{errors.acceptKvkk}</p>}
          <label className="check" style={{ marginTop: 8 }}><input type="checkbox" name="marketing" /><span className="muted">İsteğe bağlı: yeni koleksiyonlar ve stüdyo haberleri hakkında e-posta almak istiyorum. Sipariş için gerekli değildir.</span></label>
        </fieldset>
      </div>

      <aside className="summary-card" aria-label="Sipariş özeti">
        <h2 className="eyebrow" style={{ color: "var(--fg)" }}>Sipariş özeti</h2>
        <ul className="stack" style={{ ["--stack" as string]: "10px" }}>
          {lines.map((l) => {
            const q = quote?.lines.find((x) => x.productId === l.productId && x.variantId === l.variantId);
            return (
              <li key={`${l.productId}-${l.variantId}`} className="small" style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
                <span>{l.snapshot.name} · {l.snapshot.color} × {l.qty}</span>
                <span>{q ? formatPrice(q.lineTotal) : "—"}</span>
              </li>
            );
          })}
        </ul>
        <CartTotals />
        {note && <p className="small muted">Not: {note}</p>}
        <p className="small muted">
          {paymentMode === "iyzico"
            ? "Siparişi onayladığınızda iyzico'nun güvenli ödeme sayfasına yönlendirilirsiniz. Kart bilgileriniz sitemizde işlenmez veya saklanmaz."
            : "Siparişiniz alındıktan sonra stüdyo, iyzico ödeme bağlantısını e-posta ile iletir. Ödeme doğrulanmadan üretime başlanmaz."}
        </p>
        <div id="checkout-status" tabIndex={-1} aria-live="assertive">
          {message && <p className="notice notice--danger small">{message}</p>}
        </div>
        <button type="submit" className="btn btn--block" data-loading={loading} disabled={!quote || hasErrors || quoteLoading || !backendReady || !idempotencyKey}>
          {quote ? `Siparişi onayla · ${formatPrice(quote.total)}` : "Siparişi onayla"}
        </button>
        <p className="small muted">“Siparişi onayla” ile ödeme yükümlülüğü doğuran bir sipariş vermiş olursunuz.</p>
      </aside>
    </form>
  );
}
