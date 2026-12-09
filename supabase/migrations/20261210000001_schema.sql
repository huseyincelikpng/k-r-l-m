-- ─────────────────────────────────────────────────────────────
-- KIRILIM STUDIO — veritabanı şeması
-- Para birimleri kuruş cinsinden integer (KDV dahil). Zaman damgaları timestamptz.
-- Uygulama sunucusu servis rolüyle yazar (doğrulama ve yetki kontrolünden sonra);
-- tarayıcıdan doğrudan erişim RLS politikalarıyla sınırlandırılır (bkz. 0002_rls.sql).
-- ─────────────────────────────────────────────────────────────
create extension if not exists pgcrypto;

-- Kullanıcı profilleri (auth.users ile 1-1)
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  phone text not null default '',
  role text not null default 'customer' check (role in ('customer', 'admin')),
  created_at timestamptz not null default now()
);

create table public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  label text not null default '',
  full_name text not null, phone text not null, line1 text not null, line2 text default '',
  district text not null, city text not null, postal_code text not null, country text not null default 'TR',
  company text default '', tax_id text default '',
  is_default_shipping boolean not null default false,
  is_default_billing boolean not null default false
);
create index on public.addresses (user_id);

create table public.collections (
  id text primary key default gen_random_uuid()::text,
  slug text not null unique,
  code text not null,
  name text not null,
  tagline text not null default '',
  concept text not null default '',
  description text not null default '',
  hero_image text not null default '',
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  sort int not null default 0,
  is_demo boolean not null default false
);

create table public.categories (
  id text primary key default gen_random_uuid()::text,
  slug text not null unique,
  name text not null,
  name_en text not null default '',
  sort int not null default 0
);

create table public.products (
  id text primary key default gen_random_uuid()::text,
  slug text not null unique,
  code text not null unique,
  name text not null,
  subtitle text not null default '',
  collection_id text references public.collections(id) on delete set null,
  category_id text references public.categories(id) on delete set null,
  story text not null default '',
  material text not null default '',
  finish text not null default '',
  dimensions jsonb not null default '{"width_mm":0,"height_mm":0,"depth_mm":0}',
  weight_g int not null default 0,
  production_method text not null default '',
  care text not null default '',
  box_contents text not null default '',
  limitations text not null default '',
  lead_time_min_days int not null default 0,
  lead_time_max_days int not null default 0,
  base_price int not null check (base_price >= 0),
  tax_rate numeric(5,2) not null default 20,
  fulfillment text not null default 'made_to_order' check (fulfillment in ('made_to_order', 'in_stock')),
  stock int not null default 0 check (stock >= 0),
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  readiness text not null default 'concept' check (readiness in ('concept', 'prototype', 'approved')),
  featured boolean not null default false,
  sort int not null default 0,
  is_demo boolean not null default false,
  seo_title text, seo_description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.products (status, sort);
create index on public.products (collection_id);

-- ÖZEL: maliyetler müşteriye asla açılmaz
create table public.product_costs (
  id text primary key default gen_random_uuid()::text,
  product_id text not null unique references public.products(id) on delete cascade,
  production_cost int not null default 0,
  packaging_cost int not null default 0,
  shipping_cost int not null default 0,
  commission_rate numeric(5,2) not null default 0,
  ad_cost_per_unit int not null default 0,
  other_cost int not null default 0,
  is_estimate boolean not null default true,
  updated_at timestamptz not null default now()
);

create table public.product_variants (
  id text primary key default gen_random_uuid()::text,
  product_id text not null references public.products(id) on delete cascade,
  sku text not null unique,
  color_name text not null,
  color_hex text not null default '#cccccc',
  material_note text not null default '',
  price int check (price is null or price >= 0),
  lead_time_max_days int,
  is_default boolean not null default false,
  status text not null default 'published' check (status in ('draft', 'published', 'archived')),
  sort int not null default 0
);
create index on public.product_variants (product_id);

create table public.product_images (
  id text primary key default gen_random_uuid()::text,
  product_id text not null references public.products(id) on delete cascade,
  variant_id text references public.product_variants(id) on delete cascade,
  src text not null,
  alt text not null default '',
  kind text not null default 'front' check (kind in ('front','side','back','detail','in_situ','scale','production','video')),
  sort int not null default 0,
  is_concept boolean not null default false
);
create index on public.product_images (product_id, sort);

-- ÖZEL: tedarikçiler
create table public.suppliers (
  id text primary key default gen_random_uuid()::text,
  name text not null,
  contact_person text not null default '',
  phone text not null default '',
  email text not null default '',
  address text not null default '',
  methods text[] not null default '{}',
  materials text[] not null default '{}',
  unit_price_note text not null default '',
  batch_price_note text not null default '',
  avg_lead_days int not null default 0,
  notes text not null default '',
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.supplier_products (
  id text primary key default gen_random_uuid()::text,
  supplier_id text not null references public.suppliers(id) on delete cascade,
  product_id text not null references public.products(id) on delete cascade,
  unit_cost int not null default 0,
  batch_costs jsonb not null default '[]',
  lead_days int not null default 0,
  unique (supplier_id, product_id)
);

-- ÖZEL: teknik üretim dosyaları (dosyanın kendisi özel Storage bucket'ında)
create table public.production_files (
  id text primary key default gen_random_uuid()::text,
  product_id text not null references public.products(id) on delete cascade,
  kind text not null default 'other' check (kind in ('cut','drawing','bending','assembly','other')),
  filename text not null,
  storage_path text not null,
  mime text not null,
  size int not null,
  uploaded_at timestamptz not null default now()
);

create table public.orders (
  id text primary key default gen_random_uuid()::text,
  number text not null unique,
  user_id uuid references auth.users(id) on delete set null,
  status text not null default 'received' check (status in (
    'received','payment_verified','feasibility_checked','production_requested','sent_to_workshop','in_production',
    'received_from_workshop','quality_control','packaging','shipped','delivered',
    'delayed','remake','damaged','cancelled','return_requested','returned')),
  payment_status text not null default 'pending' check (payment_status in ('pending','awaiting_link','paid','failed','cancelled','refunded','partially_refunded')),
  payment_provider text not null default 'manual',
  customer_email text not null,
  customer_name text not null,
  customer_phone text not null,
  shipping_address jsonb not null,
  billing_address jsonb not null,
  note text not null default '',
  subtotal int not null check (subtotal >= 0),
  shipping_fee int not null default 0 check (shipping_fee >= 0),
  discount int not null default 0 check (discount >= 0),
  discount_label text,
  total int not null check (total >= 0),
  currency text not null default 'TRY',
  lead_time_max_days int not null default 0,
  legal_versions jsonb not null default '{}',
  marketing_opt_in boolean not null default false,
  is_test boolean not null default false,
  idempotency_key text not null unique,
  status_history jsonb not null default '[]',
  admin_note text not null default '',
  carrier text,
  tracking_code text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.orders (user_id);
create index on public.orders (lower(customer_email));
create index on public.orders (status);
create index on public.orders (created_at desc);

create table public.order_items (
  id text primary key default gen_random_uuid()::text,
  order_id text not null references public.orders(id) on delete cascade,
  product_id text not null references public.products(id),
  variant_id text references public.product_variants(id),
  code text not null, name text not null, color text not null default '',
  qty int not null check (qty > 0),
  unit_price int not null check (unit_price >= 0),
  line_total int not null check (line_total >= 0),
  lead_time_max_days int not null default 0
);
create index on public.order_items (order_id);

create table public.payments (
  id text primary key default gen_random_uuid()::text,
  order_id text not null references public.orders(id) on delete cascade,
  provider text not null check (provider in ('manual','iyzico')),
  mode text not null check (mode in ('sandbox','live','manual')),
  status text not null check (status in ('initiated','success','failure','refunded')),
  amount int not null,
  provider_ref text not null unique, -- mükerrer bildirim koruması
  verified_by text,
  raw jsonb not null default '{}',
  created_at timestamptz not null default now()
);
create index on public.payments (order_id);

create table public.shipments (
  id text primary key default gen_random_uuid()::text,
  order_id text not null references public.orders(id) on delete cascade,
  carrier text not null, tracking_code text not null,
  shipped_at timestamptz, delivered_at timestamptz
);

create table public.returns (
  id text primary key default gen_random_uuid()::text,
  order_id text not null references public.orders(id) on delete cascade,
  reason text not null default '',
  status text not null default 'requested' check (status in ('requested','approved','received','refunded','rejected')),
  amount int not null default 0,
  created_at timestamptz not null default now()
);

create table public.production_orders (
  id text primary key default gen_random_uuid()::text,
  number text not null unique,
  order_id text references public.orders(id) on delete set null,
  order_item_id text references public.order_items(id) on delete set null,
  supplier_id text references public.suppliers(id) on delete set null,
  product_id text not null references public.products(id),
  product_code text not null,
  qty int not null check (qty > 0),
  color text not null default '',
  thickness_mm numeric(5,1),
  dimensions text not null default '',
  cut_file_id text references public.production_files(id) on delete set null,
  bending_instructions text not null default '',
  assembly_instructions text not null default '',
  finish text not null default '',
  qc_criteria text not null default '',
  due_date date,
  supplier_cost int not null default 0,
  status text not null default 'draft' check (status in ('draft','sent','in_production','delivered','rejected','cancelled')),
  notes text not null default '',
  created_at timestamptz not null default now()
);
create index on public.production_orders (order_id);

create table public.favorites (
  id text primary key default gen_random_uuid()::text,
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id text not null references public.products(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, product_id)
);

create table public.trade_requests (
  id text primary key default gen_random_uuid()::text,
  kind text not null default 'trade' check (kind in ('trade','custom')),
  name text not null, company text not null default '', email text not null, phone text not null default '',
  project_type text not null, products text not null default '', quantity text not null default '',
  message text not null, file_path text,
  status text not null default 'new' check (status in ('new','in_review','quoted','won','lost','closed')),
  quote_amount int, admin_note text not null default '',
  created_at timestamptz not null default now()
);

create table public.contact_requests (
  id text primary key default gen_random_uuid()::text,
  name text not null, email text not null, subject text not null, message text not null,
  status text not null default 'new' check (status in ('new','answered','closed')),
  created_at timestamptz not null default now()
);

create table public.journal_posts (
  id text primary key default gen_random_uuid()::text,
  slug text not null unique,
  title text not null, excerpt text not null default '', category text not null default '',
  body jsonb not null default '[]', cover text not null default '', author text not null default '',
  status text not null default 'draft' check (status in ('draft','published','archived')),
  published_at timestamptz
);

create table public.site_settings (
  key text primary key,
  value jsonb not null
);

create table public.legal_documents (
  id text primary key default gen_random_uuid()::text,
  slug text not null unique,
  title text not null, version text not null, body jsonb not null default '[]',
  is_draft boolean not null default true,
  updated_at timestamptz not null default now()
);

create table public.consent_records (
  id text primary key default gen_random_uuid()::text,
  email text not null,
  order_id text references public.orders(id) on delete set null,
  kind text not null check (kind in ('distance_sales','pre_information','kvkk','marketing','cookies')),
  document_version text,
  granted boolean not null,
  source text not null default '',
  created_at timestamptz not null default now()
);
create index on public.consent_records (lower(email));

create table public.newsletter_subscribers (
  id text primary key default gen_random_uuid()::text,
  email text not null unique,
  status text not null default 'subscribed' check (status in ('subscribed','unsubscribed')),
  consent_text_version text not null,
  created_at timestamptz not null default now()
);

create table public.audit_logs (
  id text primary key default gen_random_uuid()::text,
  actor text not null,
  action text not null,
  entity text not null,
  entity_id text,
  data jsonb not null default '{}',
  created_at timestamptz not null default now()
);
create index on public.audit_logs (entity, entity_id);
create index on public.audit_logs (created_at desc);

-- Sıralı belge numaraları (yarış koşulu olmadan)
create sequence public.order_number_seq;
create sequence public.production_number_seq;
create or replace function public.next_doc_number(p_kind text, p_prefix text)
returns text language plpgsql security definer set search_path = public as $$
declare n bigint;
begin
  if p_kind = 'order' then n := nextval('public.order_number_seq');
  elsif p_kind = 'production' then n := nextval('public.production_number_seq');
  else raise exception 'invalid kind';
  end if;
  return p_prefix || '-' || extract(year from now())::int || '-' || lpad(n::text, 6, '0');
end $$;
revoke all on function public.next_doc_number(text, text) from public, anon, authenticated;

-- updated_at tetikleyicisi
create or replace function public.touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at := now(); return new; end $$;
create trigger products_touch before update on public.products for each row execute function public.touch_updated_at();
create trigger orders_touch before update on public.orders for each row execute function public.touch_updated_at();

-- Yeni kullanıcı için profil
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id) values (new.id) on conflict do nothing;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();
