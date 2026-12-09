import type { Order, OrderItem } from "@/lib/types";

export type PaymentInitResult =
  | { kind: "manual"; message: string }
  | { kind: "redirect"; url: string; token: string };

export interface PaymentContext {
  ip: string;
  callbackUrl: string;
}

/** Ödeme sağlayıcı adaptörü. Kart bilgisi hiçbir zaman bu sistemden geçmez. */
export interface PaymentProvider {
  readonly id: "manual" | "iyzico";
  readonly mode: "manual" | "sandbox" | "live";
  initiate(order: Order, items: OrderItem[], ctx: PaymentContext): Promise<PaymentInitResult>;
}
