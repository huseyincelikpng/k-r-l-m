"use client";
import { useSubmit } from "./useSubmit";

export function InterestForm({ productCode, productName }: { productCode: string; productName: string }) {
  const { state, message, errors, submit, loading } = useSubmit("/api/contact");
  if (state === "success") return <p className="notice notice--success" role="status">{message}</p>;
  return (
    <form
      className="form"
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        submit({
          name: fd.get("name"),
          email: fd.get("email"),
          subject: `Ürün talebi: ${productName} (${productCode})`,
          message: (fd.get("message") as string) || `${productName} satışa açıldığında bilgi almak istiyorum.`,
          kvkk: fd.get("kvkk") === "on",
        });
      }}
      noValidate
    >
      <div className="form-row form-row--2">
        <div className="field">
          <label htmlFor="int-name">Ad soyad</label>
          <input id="int-name" name="name" className="input" autoComplete="name" required aria-invalid={!!errors.name} />
          {errors.name && <p className="field__error">{errors.name}</p>}
        </div>
        <div className="field">
          <label htmlFor="int-email">E-posta</label>
          <input id="int-email" name="email" type="email" className="input" autoComplete="email" required aria-invalid={!!errors.email} />
          {errors.email && <p className="field__error">{errors.email}</p>}
        </div>
      </div>
      <div className="field">
        <label htmlFor="int-msg">Not (isteğe bağlı)</label>
        <textarea id="int-msg" name="message" className="textarea" style={{ minHeight: 80 }} maxLength={2000} />
      </div>
      <label className="check">
        <input type="checkbox" name="kvkk" required />
        <span>Talebimin yanıtlanması için bilgilerimin işlenmesine ilişkin <a className="link" href="/yasal/kvkk-aydinlatma-metni" target="_blank">KVKK aydınlatma metnini</a> okudum.</span>
      </label>
      {errors.kvkk && <p className="field__error">{errors.kvkk}</p>}
      {state === "error" && <p className="notice notice--danger" role="alert">{message}</p>}
      <button type="submit" className="btn btn--secondary" data-loading={loading}>Talep bırak</button>
    </form>
  );
}
