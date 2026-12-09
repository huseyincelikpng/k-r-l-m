import { ORDER_STATUS_LABEL, PAYMENT_STATUS_LABEL } from "@/lib/orders/status";
import type { OrderStatus, PaymentStatus } from "@/lib/types";

export function StatusPill({ status }: { status: OrderStatus }) {
  const tone = ["delayed", "damaged", "cancelled", "remake"].includes(status) ? "bad" : status === "delivered" ? "ok" : ["shipped", "packaging"].includes(status) ? "info" : "";
  return <span className={`pill ${tone ? `pill--${tone}` : ""}`}>{ORDER_STATUS_LABEL[status]}</span>;
}

export function PaymentPill({ status }: { status: PaymentStatus }) {
  const tone = status === "paid" ? "ok" : status === "failed" ? "bad" : ["refunded", "partially_refunded"].includes(status) ? "info" : "warn";
  return <span className={`pill pill--${tone}`}>{PAYMENT_STATUS_LABEL[status]}</span>;
}

export function flashFrom(sp: Record<string, string | undefined>) {
  return { ok: sp.ok?.slice(0, 300), err: sp.err?.slice(0, 300) };
}
