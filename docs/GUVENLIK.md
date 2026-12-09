# Güvenlik

## Gizli bilgiler

| Kural | Uygulama |
|---|---|
| Gizli anahtarlar istemciye sızmaz | `SUPABASE_SERVICE_ROLE_KEY`, iyzico anahtarları, `SESSION_SECRET`, `RESEND_API_KEY` yalnızca `server-only` modüllerde (`src/config/env.ts`) okunur. `NEXT_PUBLIC_` önekli yalnızca site adresi ve Supabase anon anahtarıdır. |
| Depoya girmez | `.env*` (`.env.example` hariç) ve `.data/` `.gitignore` içindedir. |
| Kart verisi | Uygulama kart numarası almaz, işlemez, saklamaz. |
| Örnek değerler | `.env.example` içindeki değerler boştur; geliştirme parolaları production'da çalışmaz. |

## Kimlik doğrulama ve yetki

- **Yönetim paneli:** Supabase Auth oturumu + veritabanında `profiles.role = 'admin'`. Kontrol her sayfada ve her server action'da sunucu tarafında yapılır (`requireAdmin`). `src/proxy.ts` yalnızca ilk süzgeçtir; güvenlik ona bağlı değildir.
- **Yerel geliştirici girişi:** Yalnızca `NODE_ENV !== production` ve Supabase yokken; HMAC imzalı, 8 saatlik, `httpOnly` + `SameSite=Strict` çerez.
- **Giriş denemeleri:** IP başına 15 dakikada 5 deneme.
- **Müşteri hesabı:** Supabase sihirli bağlantı (magic link). Misafir sipariş takibi sipariş numarası + e-posta eşleşmesi gerektirir.

## Veritabanı (RLS)

- Tüm tablolarda RLS **etkin ve zorunlu** (`force row level security`).
- Anonim kullanıcı yalnızca yayımlanmış katalog, journal, yasal metinler ve site ayarlarını okuyabilir.
- Maliyet, üretici, kârlılık, sipariş, talep ve denetim tabloları yalnızca yönetici rolüne açıktır.
- Müşteri yalnızca kendi profil, adres ve siparişlerini görür; `role` sütununu değiştiremez (sütun düzeyinde yetki).
- `audit_logs` yalnızca eklemeye açıktır; güncelleme/silme tetikleyiciyle engellenir.
- Storage: `production-files` ve `trade-uploads` **özel**, `product-images` herkese açık okuma.

## İstek güvenliği

| Önlem | Yer |
|---|---|
| Sunucu tarafı fiyatlama | İstemciden gelen fiyat kullanılmaz; sepet `priceCart` ile yeniden hesaplanır, istemcinin gördüğü toplamla eşleşmezse sipariş reddedilir. |
| Idempotency | Her ödeme denemesi benzersiz anahtar taşır; çift tıklama çift sipariş üretmez. |
| CSRF | Tüm yazma API'lerinde `Origin` / `Host` eşleşmesi; server action'lar Next.js'in kendi origin denetimiyle korunur. |
| Hız sınırı | Ödeme 6/10 dk, formlar 5/10 dk, sipariş takibi 10/10 dk, sepet fiyatlama 60/dk (IP başına). |
| Doğrulama | Tüm girdiler Zod şemalarıyla sunucuda doğrulanır. |
| Dosya yükleme | Boyut sınırı, uzantı + **içerik imzası (magic bytes)** kontrolü, rastgele dosya adı, özel depolama. İndirme yalnızca yöneticiye, `Content-Disposition: attachment` ve kısıtlı CSP ile. SVG dosyaları tarayıcıda çalıştırılmaz. |
| Başlıklar | CSP, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`. Yönetim ve hesap sayfaları `noindex`. |
| Loglar | E-posta, telefon, adres, token ve anahtar alanları loglarda maskelenir; IP adresleri tuzlu hash olarak saklanır. |
| Denetim kaydı | Yönetici girişleri, durum değişiklikleri, ödeme doğrulama, fiyat/maliyet değişiklikleri, içerik düzenlemeleri ve bildirim sonuçları `audit_logs` tablosuna yazılır. |

## Çerezler

Yalnızca zorunlu çerezler kullanılır (sepet tercihi, dil, oturum). Analitik veya pazarlama aracı eklenirse, **kullanıcı izni alınmadan çalıştırılmamalıdır**; çerez çubuğundaki tercih `kirilim_consent` altında saklanır.

## Bilinen sınırlar

- Hız sınırlayıcı bellek içidir (bkz. [YAYINLAMA.md](YAYINLAMA.md)).
- İstemci IP'si `x-nf-client-connection-ip`, `x-real-ip` ve `x-forwarded-for` başlıklarından okunur. Netlify/Vercel gibi platformlar bu başlıkları kendisi yazar; ancak uygulamayı **doğrudan internete açık bir Node sunucusunda** çalıştırırsanız istemci bu başlıkları sahteleyip hız sınırını aşabilir. Bu durumda önüne başlıkları ezen bir ters vekil sunucu (nginx, Caddy, Cloudflare) koyun.
- Yönetici hesapları için MFA, Supabase panelinden ayrıca etkinleştirilmelidir.
- Bağımsız bir sızma testi yapılmamıştır; gerçek satış öncesi önerilir.

## Güvenlik açığı bildirimi

Bir açık fark ederseniz herkese açık bir issue açmak yerine stüdyonun iletişim adresine yazın.
