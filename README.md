# KIRILIM STUDIO

**Sıradanlığın ötesinde objeler.** — Antalya merkezli bağımsız çağdaş dekoratif obje stüdyosu için sipariş üzerine üretim e-ticaret platformu.

Bu depo yalnızca bir tanıtım sayfası değil; katalog, sepet, misafir ödeme, sipariş üzerine üretim akışı, yönetim paneli, kârlılık takibi, profesyonel talep formu, SEO ve güvenlik katmanlarını içeren çalışır bir mağaza altyapısıdır.

> ⚠️ **Gerçek satışa başlamadan önce okuyun**
>
> - Sitedeki **yasal metinler (ön bilgilendirme formu, mesafeli satış sözleşmesi, KVKK aydınlatma metni, gizlilik ve çerez politikaları, teslimat/iade ve cayma formu) TASLAKTIR.** Köşeli parantez içindeki alanlar (`[ŞİRKET UNVANI]`, `[VERGİ NO]` vb.) bilerek boş bırakılmıştır. Bu metinler yayına alınmadan önce **bir avukat ve bir mali müşavir tarafından incelenmeli ve onaylanmalıdır.**
> - Fiyatlar, ürünler ve görseller **demo** içeriktir. Ürün görselleri yapay zekâ ile üretilmiş fotoğraflar değil, kod ile çizilen ve sitede “Konsept görsel” etiketiyle gösterilen SVG yer tutuculardır. Gerçek ürün fotoğrafları yüklenmeden satış yapılmamalıdır.
> - Canlı ödeme **kapalıdır.** Adım adım geçiş için [docs/CANLIYA-GECIS.md](docs/CANLIYA-GECIS.md).

---

## Hızlı başlangıç (yerel)

```powershell
npm install
copy .env.example .env.local   # ardından SESSION_SECRET ve ADMIN_DEV_PASSWORD doldurun
npm run dev
```

- Site: http://localhost:3000
- Yönetim paneli: http://localhost:3000/admin — Supabase bağlı değilken `.env.local` içindeki `ADMIN_DEV_PASSWORD` ile girilir (yalnızca geliştirme ortamında; production derlemesinde bu yöntem kapalıdır).
- Supabase olmadan veriler `.data/dev-store.json` dosyasında tutulur (git'e girmez). Sıfırlamak için dosyayı silin.

Ayrıntılı kurulum: [docs/KURULUM.md](docs/KURULUM.md)

| Komut | Açıklama |
|---|---|
| `npm run dev` | Geliştirme sunucusu |
| `npm run build` / `npm start` | Production derleme ve çalıştırma |
| `npm run lint` | TypeScript tip denetimi |
| `npm test` | Birim testleri (Vitest) |
| `npm run brand:assets` | `src/config/brand.ts` içindeki ada göre logo SVG setini yeniden üretir |
| `npm run db:seed-sql` | TypeScript demo verisinden `supabase/seed.sql` üretir |

## Teknoloji

- **Next.js 16 (App Router)**, React 19, TypeScript; `src/proxy.ts` (eski middleware'in yerini alan yeni dosya kuralı)
- **Supabase** — PostgreSQL, Auth, Storage; Row Level Security tüm tablolarda zorunlu
- **Zod** ile sunucu tarafı doğrulama, **Vitest** ile birim testleri
- Fontlar (Bodoni Moda, Cormorant Garamond, Manrope, IBM Plex Mono) `next/font` ile derleme sırasında indirilip **siteyle birlikte sunulur** (latin + latin-ext, Türkçe karakter desteği); tarayıcı Google'a istek atmaz.
- Harici UI kütüphanesi yok; tasarım sistemi `src/styles/tokens.css` içindeki CSS değişkenleridir.

## Mimari özeti

```
src/
  config/        brand.ts (marka adı tek yerden), env.ts (sunucu ortam değişkenleri)
  app/(site)/    müşteri sayfaları         app/admin/   yönetim paneli (sunucu tarafı yetki)
  app/api/       sepet fiyatlama, ödeme, formlar, iyzico callback
  lib/data/      DataStore soyutlaması: LocalStore (dev) ↔ SupabaseStore (prod) + demo seed
  lib/pricing.ts sepetin sunucuda yeniden fiyatlanması (istemci fiyatına güvenilmez)
  lib/orders/    sipariş durum makinesi ve servis katmanı
  lib/payments/  manual (iyzico bağlantısı) ve iyzico CheckoutForm adaptörleri
  lib/notify/    e-posta (Resend) — bağlı değilse “gönderilmedi” olarak kaydedilir
  lib/server/    hız sınırı, CSRF/origin kontrolü, log maskeleme, dosya doğrulama
supabase/migrations/  şema + RLS + storage politikaları      supabase/seed.sql  demo veri
```

Para birimi her yerde **kuruş cinsinden tam sayı** ve **KDV dahil** tutulur.

## Faz durumu — ne tamamlandı, ne eksik

### ✅ Tamamlanan

| Alan | Durum |
|---|---|
| Marka sistemi | Renk oranları, tipografi, 12 kolon editoryal grid, 0–2px köşe, gölge/gradyan yok; tüm etkileşim durumları (hover/focus/active/disabled/loading) |
| Logo seti | Yatay, dikey, yalnız yazı, sembol, favicon; açık/koyu/mono varyantları — `public/brand/` (ad `brand.ts`'den okunur) |
| Sayfalar | Ana sayfa, objeler (filtre/sıralama, 4:5, hover ikinci görsel), ürün detay (60/40, varyant → görsel+fiyat, ölçek diyagramı, ilgili objeler), koleksiyonlar, stüdyo, malzeme ve üretim, journal, profesyoneller, özel tasarım, iletişim, SSS, bakım rehberi, teslimat ve iade, yasal sayfalar, sipariş takibi, arama, favoriler, hesap, 404/hata |
| Hazırlık durumu | `concept` / `prototype` ürünlerde satın alma düğmesi yerine talep formu; yalnızca `approved` + yayında ürünler satılabilir (sunucuda da kontrol edilir) |
| Demo koleksiyon | REFRACTION 001 — FOLD, MONOLITH, ORBIT, VOID, SPECTRUM, AXIS (demo olarak işaretli) |
| Sepet ve ödeme | Çekmece + sayfa, misafir ödeme, sunucu tarafı fiyat doğrulama, idempotency anahtarı, beklenen toplam kontrolü, yasal onay kutuları (pazarlama izni ayrı ve zorunlu değil) |
| Sipariş akışı | 11 adımlı üretim durumu + istisna durumları (iptal, iade, sorun); geçişler ödeme durumuna bağlı |
| Yönetim paneli | Pano, siparişler, ürünler (maliyetlerle), üreticiler, üretim emirleri (yazdırılabilir), kârlılık (katkı marjı ≠ net kâr), talepler, içerik (CMS), denetim kaydı |
| Profesyoneller | Dosya yüklemeli talep formu (içerik imzasıyla tür doğrulama, özel depolama), otomatik fiyat yok |
| SEO | Sayfa metadata, sitemap, robots, JSON-LD (Organization, Product, Breadcrumb, Article, FAQ), OG görseli; demo modunda `noindex` |
| Güvenlik | Hız sınırı, Zod doğrulama, same-origin (CSRF) kontrolü, güvenlik başlıkları/CSP, denetim kaydı, log maskeleme, RLS |
| Erişilebilirlik | Atla bağlantısı, odak tuzağı, ARIA etiketleri, klavye ile kullanım, `prefers-reduced-motion` |
| Testler | 34 birim testi (fiyatlama, durum makinesi, ödeme doğrulama, para/metrik, doğrulama şemaları) |

### ⏳ Bağlanmamış / devre dışı entegrasyonlar

| Entegrasyon | Durum | Gerekenler |
|---|---|---|
| **Supabase** | Yapılandırılmadı; yerel JSON depo kullanılıyor | Proje açılması, migration + seed, ortam değişkenleri, ilk yönetici hesabı — [docs/KURULUM.md](docs/KURULUM.md) |
| **iyzico** | Kod hazır, **kapalı**. Varsayılan akış: sipariş alınır, ödeme bağlantısı stüdyo tarafından iletilir, ödeme panelde manuel doğrulanır | iyzico üye işyeri başvurusu, sandbox anahtarları, sandbox testleri, canlı onay — [docs/ODEME.md](docs/ODEME.md) |
| **E-posta (Resend)** | Kapalı (`EMAIL_PROVIDER=none`). Bildirimler gönderilmiş gibi gösterilmez; denetim kaydına “yapılandırılmadı” yazılır | Alan adı doğrulama, API anahtarı |
| **Gerçek işletme bilgileri** | Boş (`[PLACEHOLDER]`) | Şirket unvanı, vergi dairesi/no, MERSİS, adres, KEP, telefon — yönetim panelinden girilir |
| **Ürün fotoğrafları** | Yok; konsept SVG kullanılıyor | Gerçek prototip fotoğrafları |
| **Fatura / e-Arşiv** | Kapsam dışı | Mali müşavir ile seçilecek e-fatura entegratörü |
| **Kargo entegrasyonu** | Manuel (takip numarası panelden girilir) | İstenirse kargo firması API'si |
| **İngilizce içerik** | Arayüz sözlüğü (TR/EN) hazır; ürün ve editoryal içerik yalnızca Türkçe | İçerik çevirisi ve `/en` yönlendirme kararı |
| **Hız sınırı** | Bellek içi (tek sunucu için uygun) | Çok sunuculu/serverless ortamda Redis/Upstash gibi paylaşımlı depo |

### 🚦 Gerçek kullanımdan önce mutlaka

1. Yasal metinlerin avukat ve mali müşavir tarafından incelenmesi ve gerçek işletme bilgileriyle doldurulması
2. Supabase kurulumu ve production ortamında `DEMO_MODE=false`
3. iyzico sandbox testlerinin tamamlanması, ardından canlı anahtarlar ve `IYZICO_LIVE_ENABLED=true`
4. E-posta servisinin bağlanması
5. Gerçek ürün fotoğrafları, gerçek maliyetler ve doğrulanmış üretim süreleri
6. [docs/TEST-SENARYOLARI.md](docs/TEST-SENARYOLARI.md) içindeki senaryoların production benzeri ortamda çalıştırılması

Tam liste: [docs/CANLIYA-GECIS.md](docs/CANLIYA-GECIS.md)

## Dokümanlar

- [Kurulum](docs/KURULUM.md) · [Yayınlama](docs/YAYINLAMA.md) · [Ödeme (iyzico)](docs/ODEME.md) · [Güvenlik](docs/GUVENLIK.md) · [Test senaryoları](docs/TEST-SENARYOLARI.md) · [Canlıya geçiş kontrol listesi](docs/CANLIYA-GECIS.md)

## Marka adını değiştirmek

Ad, slogan, sipariş öneki ve renkler `src/config/brand.ts` içindedir. Ad değişirse `npm run brand:assets` ile logo dosyalarını yeniden üretin.
