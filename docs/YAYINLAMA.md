# Yayınlama

Proje standart bir Next.js 16 uygulamasıdır; Node.js çalıştırabilen her ortamda (`npm run build && npm start`) veya Next.js destekleyen bir barındırma platformunda yayınlanabilir.

> Ücretli bir plana **otomatik geçiş yapılmaz.** Aşağıdaki seçeneklerin ücretsiz katman koşulları sık değişir; karar vermeden önce sağlayıcının güncel fiyatlandırma ve kullanım şartları sayfasını okuyun.

## Platform seçimi — dikkat edilecekler

| Konu | Not |
|---|---|
| Ticari kullanım | Bazı platformların ücretsiz/hobi planları **ticari kullanıma izin vermez** (örneğin Vercel Hobby planı kişisel ve ticari olmayan kullanım içindir). E-ticaret sitesi ticari kullanımdır. |
| Supabase ücretsiz katmanı | Uzun süre etkinliği olmayan projeler duraklatılabilir; yedekleme ve kaynak sınırları kısıtlıdır. Gerçek satışta ücretli plan ve günlük yedek değerlendirilmelidir. |
| Serverless + hız sınırı | Uygulamadaki hız sınırlayıcı bellek içidir. Birden fazla örnek/serverless fonksiyonda her örnek kendi sayacını tutar; trafik arttığında Redis/Upstash gibi paylaşımlı bir depoya taşıyın (`src/lib/server/security.ts`). |
| Dosya sistemi | Production'da yerel `.data` klasörüne yazılmaz; tüm kalıcı veri ve yüklemeler Supabase'e gider. |

## Ortam değişkenleri (production)

Platformun gizli değişken ayarına girin — **depoya değil**.

```
NEXT_PUBLIC_SITE_URL=https://alanadiniz.com
DEMO_MODE=true            # gerçek satışa kadar true kalmalı
SESSION_SECRET=<32+ karakter rastgele>
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...      # yalnızca sunucu
PAYMENT_PROVIDER=manual
IYZICO_MODE=sandbox
IYZICO_LIVE_ENABLED=false
EMAIL_PROVIDER=none
```

`ADMIN_DEV_PASSWORD` production'da gerekmez ve kullanılmaz.

## Adımlar

1. Depoyu **özel (private)** bir GitHub deposuna gönderin. `.env*` ve `.data/` zaten `.gitignore` içindedir; göndermeden önce `git status` ile kontrol edin.
2. Barındırma platformunda yeni proje → depoyu bağlayın → framework: Next.js, build: `npm run build`, Node 20.9+.
3. Ortam değişkenlerini girin, yayınlayın.
4. Alan adını bağlayın, HTTPS'in etkin olduğunu doğrulayın, `NEXT_PUBLIC_SITE_URL` değerini alan adına göre güncelleyin.
5. Supabase → Authentication → URL Configuration'a alan adını ve `/auth/callback` adresini ekleyin.
6. Kontroller:
   - `https://alanadiniz.com/robots.txt` — demo modunda tüm site `noindex` olarak işaretlenir; `DEMO_MODE=false` olduğunda indekslemeye açılır.
   - `https://alanadiniz.com/sitemap.xml`
   - `/admin` giriş yapılmadan `/admin/giris` sayfasına yönlendirmeli.
   - Tarayıcı geliştirici araçlarında güvenlik başlıkları (CSP, X-Frame-Options, Referrer-Policy) görünmeli.

## Güncelleme

- Veritabanı değişiklikleri yeni bir migration dosyasıyla (`supabase/migrations/<tarih>_aciklama.sql`) eklenir; mevcut migration'lar düzenlenmez.
- Yayın öncesi her seferinde `npm run lint && npm test && npm run build`.
