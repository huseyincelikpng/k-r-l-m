import { z } from "zod";

/** Sunucu tarafı giriş doğrulama şemaları. İstemci doğrulaması yalnızca kullanıcı deneyimi içindir. */
const str = (max: number, msg = "Bu alan zorunludur") => z.string().trim().min(1, msg).max(max, `En fazla ${max} karakter`);
const optStr = (max: number) => z.string().trim().max(max, `En fazla ${max} karakter`).optional().default("");
const email = z.string().trim().toLowerCase().pipe(z.email("Geçerli bir e-posta adresi girin")).pipe(z.string().max(254));
const phone = z
  .string()
  .trim()
  .regex(/^[+\d][\d\s()-]{6,19}$/, "Geçerli bir telefon numarası girin");
const mustAccept = (msg: string) => z.literal(true, msg);

export const contactSchema = z.object({
  name: str(120),
  email,
  subject: str(200),
  message: str(4000),
  kvkk: mustAccept("Devam etmek için aydınlatma metnini onaylayın"),
});

export const newsletterSchema = z.object({
  email,
  consent: mustAccept("Abonelik için açık izin gereklidir"),
});

export const tradeSchema = z.object({
  kind: z.enum(["trade", "custom"]).default("trade"),
  name: str(120),
  company: optStr(160),
  email,
  phone: z.union([phone, z.literal("")]).optional().default(""),
  project_type: str(80, "Proje tipini seçin"),
  products: optStr(500),
  quantity: optStr(60),
  message: str(5000, "Kısa bir açıklama yazın"),
  kvkk: mustAccept("Devam etmek için aydınlatma metnini onaylayın"),
});

export const addressSchema = z.object({
  full_name: str(120),
  phone,
  line1: str(200, "Adres zorunludur"),
  line2: optStr(200),
  district: str(80, "İlçe zorunludur"),
  city: str(80, "İl zorunludur"),
  postal_code: z.string().trim().regex(/^\d{5}$/, "5 haneli posta kodu girin"),
  country: z.literal("TR").default("TR"),
  company: optStr(160),
  tax_id: z
    .string()
    .trim()
    .regex(/^(\d{10,11})?$/, "Vergi / TC kimlik no 10–11 hane olmalı")
    .optional()
    .default(""),
});

export const cartLinesSchema = z
  .array(
    z.object({
      productId: z.string().min(1).max(64),
      variantId: z.string().min(1).max(64).nullable(),
      qty: z.number().int().min(1).max(20),
    }),
  )
  .min(1, "Çantanız boş")
  .max(30);

export const checkoutSchema = z
  .object({
    email,
    lines: cartLinesSchema,
    shipping: addressSchema,
    billingSame: z.boolean(),
    billing: addressSchema.optional(),
    note: optStr(500),
    acceptPreInfo: mustAccept("Ön bilgilendirme formunu onaylamanız gerekiyor"),
    acceptContract: mustAccept("Mesafeli satış sözleşmesini onaylamanız gerekiyor"),
    acceptKvkk: mustAccept("KVKK aydınlatma metnini okuduğunuzu onaylayın"),
    marketing: z.boolean().default(false),
    idempotencyKey: z.string().uuid(),
    expectedTotal: z.number().int().nonnegative(),
  })
  .refine((d) => d.billingSame || !!d.billing, { path: ["billing"], message: "Fatura adresini doldurun" });

export const trackSchema = z.object({
  number: z.string().trim().toUpperCase().regex(/^[A-Z]{2,5}-\d{4}-\d{4,8}$/, "Sipariş numarası örn. KRL-2026-000123 biçiminde olmalı"),
  email,
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;
