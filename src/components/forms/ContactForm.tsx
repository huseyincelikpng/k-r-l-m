"use client";
import { useSubmit } from "./useSubmit";
import { Field, TextInput } from "./Field";

export function ContactForm() {
  const { state, message, errors, submit, loading } = useSubmit("/api/contact");
  if (state === "success") return <p className="notice notice--success" role="status">{message}</p>;
  return (
    <form
      className="form"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        submit({ name: fd.get("name"), email: fd.get("email"), subject: fd.get("subject"), message: fd.get("message"), kvkk: fd.get("kvkk") === "on" });
      }}
    >
      <div className="form-row form-row--2">
        <TextInput id="c-name" name="name" label="Ad soyad" autoComplete="name" required error={errors.name} />
        <TextInput id="c-email" name="email" type="email" label="E-posta" autoComplete="email" required error={errors.email} />
      </div>
      <Field id="c-subject" label="Konu" error={errors.subject}>
        <select id="c-subject" name="subject" className="select" defaultValue="Genel soru">
          <option>Genel soru</option>
          <option>Sipariş hakkında</option>
          <option>Ürün bilgisi</option>
          <option>İade / cayma</option>
          <option>Basın ve iş birliği</option>
        </select>
      </Field>
      <Field id="c-msg" label="Mesajınız" error={errors.message}>
        <textarea id="c-msg" name="message" className="textarea" required maxLength={4000} aria-invalid={!!errors.message} />
      </Field>
      <label className="check">
        <input type="checkbox" name="kvkk" />
        <span>Mesajımın yanıtlanması için bilgilerimin işlenmesine ilişkin <a href="/yasal/kvkk-aydinlatma-metni" className="link" target="_blank">KVKK aydınlatma metnini</a> okudum.</span>
      </label>
      {errors.kvkk && <p className="field__error">{errors.kvkk}</p>}
      {state === "error" && <p className="notice notice--danger" role="alert">{message}</p>}
      <button type="submit" className="btn" data-loading={loading} style={{ justifySelf: "start" }}>Gönder</button>
    </form>
  );
}
