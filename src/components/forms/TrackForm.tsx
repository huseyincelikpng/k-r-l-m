"use client";
import { useSubmit } from "./useSubmit";
import { TextInput } from "./Field";
import { formatDate, formatDateTime, formatPrice } from "@/lib/format";
import { ORDER_FLOW } from "@/lib/orders/status";

interface TrackResult {
  number: string;
  created_at: string;
  status: string;
  status_label: string;
  payment_status_label: string;
  history: { status: string; label: string; at: string }[];
  carrier: string | null;
  tracking_code: string | null;
  total: number;
  is_test: boolean;
  lead_time_max_days: number;
  items: { name: string; code: string; color: string; qty: number; line_total: number }[];
}

const FLOW_LABELS = [
  "Sipariş alındı", "Ödeme doğrulandı", "Üretim uygunluğu kontrol edildi", "Üretim talebi oluşturuldu", "Atölyeye gönderildi",
  "Üretimde", "Atölyeden teslim alındı", "Kalite kontrolünde", "Paketleniyor", "Kargoya verildi", "Teslim edildi",
];

export function TrackForm({ initialNumber = "" }: { initialNumber?: string }) {
  const { state, message, errors, submit, loading, data } = useSubmit<TrackResult>("/api/orders/track");
  const d = data;
  const currentIdx = d ? ORDER_FLOW.indexOf(d.status as (typeof ORDER_FLOW)[number]) : -1;

  return (
    <div className="stack" style={{ ["--stack" as string]: "48px" }}>
      <form
        className="form"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          const fd = new FormData(e.currentTarget);
          submit({ number: fd.get("number"), email: fd.get("email") });
        }}
      >
        <div className="form-row form-row--2">
          <TextInput id="tr-no" name="number" label="Sipariş numarası" placeholder="KRL-2026-000001" defaultValue={initialNumber} required error={errors.number} autoCapitalize="characters" />
          <TextInput id="tr-email" name="email" type="email" label="Siparişte kullanılan e-posta" autoComplete="email" required error={errors.email} />
        </div>
        {state === "error" && !errors.number && !errors.email && <p className="notice notice--danger" role="alert">{message}</p>}
        <button type="submit" className="btn" data-loading={loading} style={{ justifySelf: "start" }}>Siparişi sorgula</button>
      </form>

      {state === "success" && d && (
        <section className="g12" aria-live="polite" style={{ rowGap: 40 }}>
          <div style={{ gridColumn: "1 / span 5" }} className="stack">
            <p className="eyebrow">Sipariş {d.number}{d.is_test ? " · TEST" : ""}</p>
            <h2 className="display-s">{d.status_label}</h2>
            <dl className="kv">
              <dt>Sipariş tarihi</dt><dd>{formatDate(d.created_at)}</dd>
              <dt>Ödeme</dt><dd>{d.payment_status_label}</dd>
              <dt>Toplam</dt><dd>{formatPrice(d.total)}</dd>
              {d.lead_time_max_days > 0 && (<><dt>Tahmini üretim</dt><dd>en geç {d.lead_time_max_days} iş günü</dd></>)}
              {d.tracking_code && (<><dt>Kargo</dt><dd>{d.carrier} · <span className="meta">{d.tracking_code}</span></dd></>)}
            </dl>
            <ul className="stack" style={{ ["--stack" as string]: "6px" }}>
              {d.items.map((i) => (
                <li key={i.code} className="small">{i.name} · <span className="meta">{i.code}</span> · {i.color} × {i.qty}</li>
              ))}
            </ul>
          </div>
          <ol className="timeline" style={{ gridColumn: "7 / span 6" }} aria-label="Üretim adımları">
            {ORDER_FLOW.map((s, idx) => {
              const ev = d.history.find((h) => h.status === s);
              return (
                <li key={s} data-done={idx <= currentIdx} data-current={idx === currentIdx}>
                  <span>
                    {FLOW_LABELS[idx]}
                    {ev && <span className="muted"> · {formatDateTime(ev.at)}</span>}
                  </span>
                </li>
              );
            })}
            {d.history.filter((h) => !ORDER_FLOW.includes(h.status as (typeof ORDER_FLOW)[number])).map((h) => (
              <li key={h.at} data-done="true" data-current="true"><span>{h.label} · <span className="muted">{formatDateTime(h.at)}</span></span></li>
            ))}
          </ol>
        </section>
      )}
    </div>
  );
}
