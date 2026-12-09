-- ─────────────────────────────────────────────────────────────
-- Row Level Security
-- İlke: her tabloda RLS açık. Varsayılan erişim YOK; yalnızca aşağıdaki politikalar izin verir.
-- Yönetici yetkisi veritabanındaki profiles.role alanından gelir (frontend kontrolüne dayanmaz).
-- ─────────────────────────────────────────────────────────────

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

do $$
declare t text;
begin
  foreach t in array array[
    'profiles','addresses','collections','categories','products','product_costs','product_variants','product_images',
    'suppliers','supplier_products','production_files','production_orders','orders','order_items','payments','shipments',
    'returns','favorites','trade_requests','contact_requests','journal_posts','site_settings','legal_documents',
    'consent_records','newsletter_subscribers','audit_logs'
  ] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('alter table public.%I force row level security', t);
    -- Yönetici: tam erişim
    execute format('create policy admin_all on public.%I for all to authenticated using (public.is_admin()) with check (public.is_admin())', t);
  end loop;
end $$;

-- Herkese açık katalog (yalnızca yayında olanlar)
create policy public_read on public.collections for select to anon, authenticated using (status = 'published');
create policy public_read on public.categories for select to anon, authenticated using (true);
create policy public_read on public.products for select to anon, authenticated using (status = 'published');
create policy public_read on public.product_variants for select to anon, authenticated
  using (status = 'published' and exists (select 1 from public.products p where p.id = product_id and p.status = 'published'));
create policy public_read on public.product_images for select to anon, authenticated
  using (exists (select 1 from public.products p where p.id = product_id and p.status = 'published'));
create policy public_read on public.journal_posts for select to anon, authenticated using (status = 'published');
create policy public_read on public.legal_documents for select to anon, authenticated using (true);
create policy public_read on public.site_settings for select to anon, authenticated using (true);

-- Müşteri: yalnızca kendi verileri
create policy own_profile_read on public.profiles for select to authenticated using (id = auth.uid());
create policy own_profile_update on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
-- Rol alanı kullanıcı tarafından değiştirilemez (sütun düzeyi yetki)
revoke update on public.profiles from authenticated;
grant update (full_name, phone) on public.profiles to authenticated;

create policy own_addresses on public.addresses for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy own_favorites on public.favorites for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy own_orders on public.orders for select to authenticated using (user_id = auth.uid());
create policy own_order_items on public.order_items for select to authenticated
  using (exists (select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid()));
create policy own_shipments on public.shipments for select to authenticated
  using (exists (select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid()));
create policy own_returns on public.returns for select to authenticated
  using (exists (select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid()));

-- Özel tablolar (product_costs, suppliers, supplier_products, production_files, production_orders, payments,
-- trade_requests, contact_requests, consent_records, newsletter_subscribers, audit_logs) için
-- yalnızca admin_all politikası vardır: müşteri ve anonim kullanıcılar hiçbir satırı göremez.

-- Denetim kayıtları değiştirilemez / silinemez
create or replace function public.audit_logs_immutable() returns trigger language plpgsql as $$
begin raise exception 'audit_logs append-only'; end $$;
create trigger audit_logs_no_update before update or delete on public.audit_logs
  for each row execute function public.audit_logs_immutable();

-- ── Storage: özel bucket'lar ─────────────────────────────────
insert into storage.buckets (id, name, public) values
  ('production-files', 'production-files', false),
  ('trade-uploads', 'trade-uploads', false),
  ('product-images', 'product-images', true)
on conflict (id) do nothing;

create policy "admin manage private files" on storage.objects for all to authenticated
  using (bucket_id in ('production-files', 'trade-uploads', 'product-images') and public.is_admin())
  with check (bucket_id in ('production-files', 'trade-uploads', 'product-images') and public.is_admin());
create policy "public read product images" on storage.objects for select to anon, authenticated
  using (bucket_id = 'product-images');
