/**
 * Veri modeli. Alan adları PostgreSQL şemasıyla (supabase/migrations) birebir aynıdır (snake_case).
 * Para birimleri her yerde kuruş cinsinden tam sayıdır (249000 = 2.490,00 TL). Fiyatlar KDV dahildir.
 */

export type ID = string;
export type ISODate = string;

export type PublishStatus = "draft" | "published" | "archived";
/** Üretilebilirlik: concept → prototype → approved. Yalnızca approved ürünler satışa açılır. */
export type Readiness = "concept" | "prototype" | "approved";
export type Fulfillment = "made_to_order" | "in_stock";
export type ImageKind = "front" | "side" | "back" | "detail" | "in_situ" | "scale" | "production" | "video";

export interface Collection {
  id: ID;
  slug: string;
  code: string; // "001"
  name: string; // "REFRACTION"
  tagline: string;
  concept: string;
  description: string;
  hero_image: string;
  status: PublishStatus;
  sort: number;
  is_demo: boolean;
}

export interface Category {
  id: ID;
  slug: string;
  name: string;
  name_en: string;
  sort: number;
}

export interface Dimensions {
  width_mm: number;
  height_mm: number;
  depth_mm: number;
}

export interface Product {
  id: ID;
  slug: string;
  code: string; // "RF-001"
  name: string; // "FOLD"
  subtitle: string; // "Isıyla şekillendirilen heykelsi obje"
  collection_id: ID;
  category_id: ID;
  story: string;
  material: string;
  finish: string;
  dimensions: Dimensions;
  weight_g: number;
  production_method: string;
  care: string;
  box_contents: string;
  limitations: string;
  lead_time_min_days: number;
  lead_time_max_days: number;
  base_price: number; // kuruş, KDV dahil
  tax_rate: number; // %
  fulfillment: Fulfillment;
  stock: number; // yalnızca in_stock için anlamlı
  status: PublishStatus;
  readiness: Readiness;
  featured: boolean;
  sort: number;
  is_demo: boolean;
  seo_title: string | null;
  seo_description: string | null;
  created_at: ISODate;
  updated_at: ISODate;
}

/** Yalnızca yönetici görür. Müşteriye hiçbir koşulda gönderilmez. */
export interface ProductCost {
  id: ID;
  product_id: ID;
  production_cost: number;
  packaging_cost: number;
  shipping_cost: number;
  commission_rate: number; // % (ödeme komisyonu)
  ad_cost_per_unit: number;
  other_cost: number;
  is_estimate: boolean; // varsayımsal değer mi
  updated_at: ISODate;
}

export interface ProductVariant {
  id: ID;
  product_id: ID;
  sku: string;
  color_name: string;
  color_hex: string;
  material_note: string;
  price: number | null; // null = ürün base_price
  lead_time_max_days: number | null;
  is_default: boolean;
  status: PublishStatus;
  sort: number;
}

export interface ProductImage {
  id: ID;
  product_id: ID;
  variant_id: ID | null;
  /** "art:<shape>" yerel placeholder render; aksi halde /public veya Storage URL'si */
  src: string;
  alt: string;
  kind: ImageKind;
  sort: number;
  is_concept: boolean; // konsept/placeholder görseli — gerçek ürün fotoğrafı değildir
}

export interface Supplier {
  id: ID;
  name: string;
  contact_person: string;
  phone: string;
  email: string;
  address: string;
  methods: string[];
  materials: string[];
  unit_price_note: string;
  batch_price_note: string;
  avg_lead_days: number;
  notes: string;
  active: boolean;
  created_at: ISODate;
}

export interface SupplierProduct {
  id: ID;
  supplier_id: ID;
  product_id: ID;
  unit_cost: number;
  batch_costs: { min_qty: number; unit_cost: number }[];
  lead_days: number;
}

export interface ProductionFile {
  id: ID;
  product_id: ID;
  kind: "cut" | "drawing" | "bending" | "assembly" | "other";
  filename: string;
  storage_path: string;
  mime: string;
  size: number;
  uploaded_at: ISODate;
}

export type OrderStatus =
  | "received"
  | "payment_verified"
  | "feasibility_checked"
  | "production_requested"
  | "sent_to_workshop"
  | "in_production"
  | "received_from_workshop"
  | "quality_control"
  | "packaging"
  | "shipped"
  | "delivered"
  | "delayed"
  | "remake"
  | "damaged"
  | "cancelled"
  | "return_requested"
  | "returned";

export type PaymentStatus =
  | "pending"
  | "awaiting_link"
  | "paid"
  | "failed"
  | "cancelled"
  | "refunded"
  | "partially_refunded";

export interface Address {
  full_name: string;
  phone: string;
  line1: string;
  line2?: string;
  district: string;
  city: string;
  postal_code: string;
  country: string;
  tax_id?: string;
  company?: string;
}

export interface StatusEvent {
  status: OrderStatus;
  at: ISODate;
  note?: string;
  by?: string;
}

export interface Order {
  id: ID;
  number: string;
  user_id: ID | null;
  status: OrderStatus;
  payment_status: PaymentStatus;
  payment_provider: string;
  customer_email: string;
  customer_name: string;
  customer_phone: string;
  shipping_address: Address;
  billing_address: Address;
  note: string;
  subtotal: number;
  shipping_fee: number;
  discount: number;
  discount_label: string | null;
  total: number;
  currency: "TRY";
  lead_time_max_days: number;
  legal_versions: Record<string, string>;
  marketing_opt_in: boolean;
  is_test: boolean;
  idempotency_key: string;
  status_history: StatusEvent[];
  admin_note: string;
  carrier: string | null;
  tracking_code: string | null;
  created_at: ISODate;
  updated_at: ISODate;
}

export interface OrderItem {
  id: ID;
  order_id: ID;
  product_id: ID;
  variant_id: ID | null;
  code: string;
  name: string;
  color: string;
  qty: number;
  unit_price: number;
  line_total: number;
  lead_time_max_days: number;
}

export interface Payment {
  id: ID;
  order_id: ID;
  provider: "manual" | "iyzico";
  mode: "sandbox" | "live" | "manual";
  status: "initiated" | "success" | "failure" | "refunded";
  amount: number;
  provider_ref: string; // iyzico token / paymentId veya manuel referans — benzersiz
  verified_by: string | null;
  raw: Record<string, unknown>;
  created_at: ISODate;
}

export interface Shipment {
  id: ID;
  order_id: ID;
  carrier: string;
  tracking_code: string;
  shipped_at: ISODate | null;
  delivered_at: ISODate | null;
}

export interface ReturnRequest {
  id: ID;
  order_id: ID;
  reason: string;
  status: "requested" | "approved" | "received" | "refunded" | "rejected";
  amount: number;
  created_at: ISODate;
}

export interface ProductionOrder {
  id: ID;
  number: string;
  order_id: ID | null;
  order_item_id: ID | null;
  supplier_id: ID | null;
  product_id: ID;
  product_code: string;
  qty: number;
  color: string;
  thickness_mm: number | null;
  dimensions: string;
  cut_file_id: ID | null;
  bending_instructions: string;
  assembly_instructions: string;
  finish: string;
  qc_criteria: string;
  due_date: string | null;
  supplier_cost: number;
  status: "draft" | "sent" | "in_production" | "delivered" | "rejected" | "cancelled";
  notes: string;
  created_at: ISODate;
}

export interface TradeRequest {
  id: ID;
  kind: "trade" | "custom";
  name: string;
  company: string;
  email: string;
  phone: string;
  project_type: string;
  products: string;
  quantity: string;
  message: string;
  file_path: string | null;
  status: "new" | "in_review" | "quoted" | "won" | "lost" | "closed";
  quote_amount: number | null;
  admin_note: string;
  created_at: ISODate;
}

export interface ContactRequest {
  id: ID;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: "new" | "answered" | "closed";
  created_at: ISODate;
}

export interface JournalPost {
  id: ID;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  body: string[]; // paragraflar; "## " ile başlayan satırlar ara başlıktır
  cover: string;
  author: string;
  status: PublishStatus;
  published_at: ISODate | null;
}

export interface LegalDocument {
  id: ID;
  slug: string;
  title: string;
  version: string;
  body: string[];
  is_draft: boolean;
  updated_at: ISODate;
}

export interface ConsentRecord {
  id: ID;
  email: string;
  order_id: ID | null;
  kind: "distance_sales" | "pre_information" | "kvkk" | "marketing" | "cookies";
  document_version: string | null;
  granted: boolean;
  source: string;
  created_at: ISODate;
}

export interface NewsletterSubscriber {
  id: ID;
  email: string;
  status: "subscribed" | "unsubscribed";
  consent_text_version: string;
  created_at: ISODate;
}

export interface AuditLog {
  id: ID;
  actor: string;
  action: string;
  entity: string;
  entity_id: string | null;
  data: Record<string, unknown>;
  created_at: ISODate;
}

export interface Favorite {
  id: ID;
  user_id: ID;
  product_id: ID;
  created_at: ISODate;
}

export interface Profile {
  id: ID;
  full_name: string;
  phone: string;
  role: "customer" | "admin";
  created_at: ISODate;
}

export interface SavedAddress extends Address {
  id: ID;
  user_id: ID;
  label: string;
  is_default_shipping: boolean;
  is_default_billing: boolean;
}

export interface SiteSettingRow {
  key: string;
  value: unknown;
}

export interface TableMap {
  collections: Collection;
  categories: Category;
  products: Product;
  product_costs: ProductCost;
  product_variants: ProductVariant;
  product_images: ProductImage;
  suppliers: Supplier;
  supplier_products: SupplierProduct;
  production_files: ProductionFile;
  production_orders: ProductionOrder;
  orders: Order;
  order_items: OrderItem;
  payments: Payment;
  shipments: Shipment;
  returns: ReturnRequest;
  trade_requests: TradeRequest;
  contact_requests: ContactRequest;
  journal_posts: JournalPost;
  legal_documents: LegalDocument;
  consent_records: ConsentRecord;
  newsletter_subscribers: NewsletterSubscriber;
  audit_logs: AuditLog;
  favorites: Favorite;
  profiles: Profile;
  addresses: SavedAddress;
  site_settings: SiteSettingRow;
}

export type TableName = keyof TableMap;
