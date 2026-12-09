"use client";
import { useSubmit } from "./useSubmit";

/** Bülten — pazarlama izni ayrı, açık ve varsayılan olarak işaretsizdir. */
export function NewsletterForm({ consentText }: { consentText: string }) {
  const { state, message, errors, submit, loading } = useSubmit("/api/newsletter");
  if (state === "success") return <p className="notice notice--success" role="status">{message}</p>;
  return (
    <form
      className="form"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        submit({ email: fd.get("email"), consent: fd.get("consent") === "on" });
      }}
    >
      <div className="field">
        <label htmlFor="nl-email">E-posta adresi</label>
        <div className="inline-form">
          <input id="nl-email" name="email" type="email" className="input" autoComplete="email" required aria-invalid={!!errors.email} aria-describedby={errors.email ? "nl-email-err" : undefined} />
          <button type="submit" className="btn" data-loading={loading}>Abone ol</button>
        </div>
        {errors.email && <p className="field__error" id="nl-email-err">{errors.email}</p>}
      </div>
      <label className="check">
        <input type="checkbox" name="consent" />
        <span>{consentText} <a href="/yasal/kvkk-aydinlatma-metni" className="link">KVKK aydınlatma metni</a></span>
      </label>
      {errors.consent && <p className="field__error">{errors.consent}</p>}
      {state === "error" && !errors.email && !errors.consent && <p className="notice notice--danger" role="alert">{message}</p>}
    </form>
  );
}
