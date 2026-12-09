"use client";
import { useSubmit } from "./useSubmit";
import { Field, TextInput } from "./Field";

const PROJECT_TYPES = {
  trade: ["Konut projesi", "Otel / konaklama", "Restoran / kafe", "Ofis / kurumsal mekân", "Perakende / showroom", "Kurumsal hediye", "Diğer"],
  custom: ["Özel renk", "Özel ölçü", "Kişiye özel obje", "Hediye", "Diğer"],
};

export function TradeForm({ kind = "trade", products }: { kind?: "trade" | "custom"; products: { code: string; name: string }[] }) {
  const { state, message, errors, submit, loading } = useSubmit("/api/trade");
  if (state === "success") {
    return (
      <div className="notice notice--success" role="status">
        <p>{message}</p>
        <p className="small muted" style={{ marginTop: 8 }}>Fiyatlar talebin kapsamına göre stüdyo tarafından hazırlanır; otomatik fiyat verilmez.</p>
      </div>
    );
  }
  return (
    <form
      className="form"
      noValidate
      encType="multipart/form-data"
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        fd.set("kind", kind);
        const selected = fd.getAll("product_pick").map(String);
        fd.delete("product_pick");
        fd.set("products", selected.join(", "));
        submit(fd);
      }}
    >
      <div className="form-row form-row--2">
        <TextInput id="t-name" name="name" label="Ad soyad" autoComplete="name" required error={errors.name} />
        <TextInput id="t-company" name="company" label={kind === "trade" ? "Şirket / stüdyo" : "Şirket (isteğe bağlı)"} autoComplete="organization" error={errors.company} />
      </div>
      <div className="form-row form-row--2">
        <TextInput id="t-email" name="email" type="email" label="E-posta" autoComplete="email" required error={errors.email} />
        <TextInput id="t-phone" name="phone" type="tel" label="Telefon (isteğe bağlı)" autoComplete="tel" error={errors.phone} />
      </div>
      <div className="form-row form-row--2">
        <Field id="t-type" label="Proje tipi" error={errors.project_type}>
          <select id="t-type" name="project_type" className="select" required defaultValue="" aria-invalid={!!errors.project_type}>
            <option value="" disabled>Seçin</option>
            {PROJECT_TYPES[kind].map((p) => <option key={p}>{p}</option>)}
          </select>
        </Field>
        <TextInput id="t-qty" name="quantity" label="Tahmini adet" inputMode="numeric" placeholder="örn. 12" error={errors.quantity} />
      </div>
      <fieldset className="fieldset">
        <legend className="field__label" style={{ fontSize: "var(--fs-micro)", fontFamily: "var(--font-mono)", marginBottom: 4 }}>İlgilenilen ürünler</legend>
        <div className="tag-list">
          {products.map((p) => (
            <label key={p.code} className="check" style={{ gridTemplateColumns: "20px auto", marginRight: 16 }}>
              <input type="checkbox" name="product_pick" value={`${p.name} (${p.code})`} />
              <span>{p.name} <span className="meta muted">{p.code}</span></span>
            </label>
          ))}
        </div>
      </fieldset>
      <Field id="t-msg" label="Açıklama" error={errors.message} hint="Mekân, renk, ölçü ve teslim tarihi beklentinizi paylaşın.">
        <textarea id="t-msg" name="message" className="textarea" required maxLength={5000} aria-invalid={!!errors.message} />
      </Field>
      <Field id="t-file" label="Referans dosyası (isteğe bağlı)" error={errors.file} hint="PDF, JPG, PNG veya WEBP · en fazla 10 MB">
        <input id="t-file" name="file" type="file" className="input" accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp" />
      </Field>
      <label className="check">
        <input type="checkbox" name="kvkk" />
        <span>Talebimin değerlendirilmesi için bilgilerimin işlenmesine ilişkin <a href="/yasal/kvkk-aydinlatma-metni" className="link" target="_blank">KVKK aydınlatma metnini</a> okudum.</span>
      </label>
      {errors.kvkk && <p className="field__error">{errors.kvkk}</p>}
      {state === "error" && <p className="notice notice--danger" role="alert">{message}</p>}
      <button type="submit" className="btn" data-loading={loading} style={{ justifySelf: "start" }}>Talebi gönder</button>
    </form>
  );
}
