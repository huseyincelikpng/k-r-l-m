# Kurulum

## 1. Gereksinimler

- Node.js **20.9 veya üzeri** (`node -v`)
- npm
- (Production için) bir Supabase projesi

## 2. Yerel geliştirme (Supabase olmadan)

```powershell
npm install
copy .env.example .env.local
```

`.env.local` içinde en az şunları doldurun:

| Değişken | Değer |
|---|---|
| `SESSION_SECRET` | En az 32 karakter rastgele değer: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |
| `ADMIN_DEV_PASSWORD` | Yalnızca yerel yönetici girişi için uzun bir parola |
| `DEMO_MODE` | `true` (tüm siparişler TEST olarak işaretlenir) |

```powershell
npm run dev
```

- Veriler `.data/dev-store.json` dosyasında tutulur; ilk çalıştırmada demo katalogla oluşturulur. Sıfırlamak için `.data` klasörünü silin.
- Yüklenen dosyalar `.data/uploads/` altına yazılır (herkese açık değildir; yalnızca yönetici indirebilir).
- `/admin` → `ADMIN_DEV_PASSWORD` ile giriş. Bu yöntem `NODE_ENV=production` iken **otomatik olarak kapanır**.

> Yerel depo yalnızca geliştirme içindir. Production derlemesinde Supabase yoksa site katalogu demo veriden okur ama **sipariş, form ve yönetim işlemleri yazılamaz** ve kullanıcıya açık bir hata gösterilir. Bu bilinçli bir güvenlik tercihidir.

## 3. Supabase kurulumu

1. https://supabase.com üzerinde yeni proje açın (bölge olarak Avrupa önerilir — KVKK açısından veri aktarımı konusunu hukuk danışmanınızla değerlendirin).
2. **SQL Editor** üzerinden sırayla çalıştırın:
   1. `supabase/migrations/20261210000001_schema.sql` — tablolar, indeksler, sıra numaraları, tetikleyiciler
   2. `supabase/migrations/20261210000002_rls.sql` — Row Level Security politikaları ve storage bucket'ları
   3. (İsteğe bağlı) `supabase/seed.sql` — REFRACTION 001 demo katalogu

   Supabase CLI kullanıyorsanız: `supabase link` → `supabase db push` → `supabase db reset` yerine seed'i elle çalıştırın (reset tüm veriyi siler).
3. **Project Settings → API** sayfasından değerleri `.env.local` dosyasına girin:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` — **yalnızca sunucuda**. `NEXT_PUBLIC_` önekiyle asla tanımlamayın, istemci koduna veya Git'e koymayın.
4. **Authentication → URL Configuration**: Site URL olarak alan adınızı, Redirect URL olarak `https://ALAN-ADINIZ/auth/callback` ekleyin (yerelde `http://localhost:3000/auth/callback`).
5. **İlk yönetici hesabı**
   1. Authentication → Users → *Add user* ile e-posta + güçlü parola oluşturun (veya bir kez sitede `/hesap` üzerinden giriş yapın).
   2. SQL Editor:
      ```sql
      update public.profiles set role = 'admin'
      where id = (select id from auth.users where email = 'yonetici@alanadiniz.com');
      ```
   3. `/admin/giris` sayfasından bu e-posta ve parola ile girin. Supabase bağlıyken yerel geliştirici parolası kullanılmaz.
   4. Supabase panelinden yönetici hesabı için çok faktörlü doğrulamayı (MFA) etkinleştirmeniz önerilir.

## 4. Seed verisini yeniden üretmek

Demo katalog `src/lib/data/seed-catalog.ts` ve `seed-editorial.ts` içindedir. Değiştirdikten sonra:

```powershell
npm run db:seed-sql
```

## 5. Doğrulama

```powershell
npm run lint
npm test
npm run build
```

Ardından [TEST-SENARYOLARI.md](TEST-SENARYOLARI.md) içindeki elle test adımlarını izleyin.

## Sorun giderme

| Belirti | Neden / çözüm |
|---|---|
| `/admin` sürekli girişe yönlendiriyor | Supabase bağlıysa hesabın `profiles.role` değeri `admin` değil. |
| “Bu işlem için veritabanı bağlantısı gerekiyor” | Production modunda Supabase tanımlı değil. |
| `SESSION_SECRET` hatası | Production'da 32 karakterden kısa veya boş. |
| Fontlar derlemede inmiyor | `next build` sırasında internet erişimi gerekir (fontlar sonra siteyle birlikte sunulur). |
