# Ödeme — iyzico

Kart bilgileri **hiçbir zaman** bu uygulamanın sunucusuna gelmez ve saklanmaz. Ödeme iyzico'nun kendi sayfasında veya iyzico tarafından gönderilen bağlantıda alınır.

Bir siparişe **“ödendi” durumu yalnızca ödeme kuruluşundan doğrulama alındıktan sonra** verilir. Durum makinesi (`src/lib/orders/status.ts`) ödeme doğrulanmamış bir siparişin üretime geçmesine izin vermez.

## Mod 1 — Manuel bağlantı (varsayılan, `PAYMENT_PROVIDER=manual`)

Hiçbir API anahtarı gerektirmez; iyzico üye işyeri hesabınız açıldığı andan itibaren kullanılabilir.

1. Müşteri siparişi verir → sipariş `Sipariş alındı`, ödeme `Bekliyor` durumunda kaydedilir.
2. Stüdyo, iyzico panelinden (ör. “Link ile ödeme”) sipariş toplamı kadar bir ödeme bağlantısı oluşturur ve müşteriye iletir.
3. Ödeme iyzico panelinde **başarılı** görünür.
4. Yönetim paneli → Siparişler → ilgili sipariş → **Ödemeyi doğrula**: iyzico işlem/referans numarası girilir ve “ödeme kuruluşu panelinde gördüm” kutusu işaretlenir.
5. Kayıt `payments` tablosuna yazılır, aynı referans ikinci kez işlenmez, işlem denetim kaydına düşer.

## Mod 2 — iyzico CheckoutForm (`PAYMENT_PROVIDER=iyzico`)

Kod: `src/lib/payments/iyzico.ts`, callback: `src/app/api/payments/iyzico/callback/route.ts`

Akış:
1. Sipariş oluşturulur, sunucu iyzico CheckoutForm başlatma isteği gönderir (IYZWSv2 imzalı), müşteri iyzico ödeme sayfasına yönlendirilir.
2. iyzico müşteriyi `NEXT_PUBLIC_SITE_URL/api/payments/iyzico/callback` adresine geri gönderir.
3. Callback'te gelen veriye **tek başına güvenilmez**: sunucu iyzico'ya sunucu-sunucu “retrieve” sorgusu atar; ödeme durumu, tutar, para birimi ve sipariş eşleşmesi doğrulanırsa sipariş ödendi olarak işaretlenir.
4. Aynı ödeme referansı iki kez gelirse ikinci işlem yok sayılır (benzersiz `provider_ref`).

### Sandbox kurulumu

1. iyzico sandbox hesabı açın ve sandbox API anahtarlarını alın.
2. `.env.local`:
   ```
   PAYMENT_PROVIDER=iyzico
   IYZICO_MODE=sandbox
   IYZICO_LIVE_ENABLED=false
   IYZICO_API_KEY=<sandbox api key>
   IYZICO_SECRET_KEY=<sandbox secret key>
   ```
3. Yönetim paneli → Pano → “Sistem durumu” bölümünde iyzico'nun **sandbox / hazır** göründüğünü doğrulayın.
4. iyzico'nun resmi dokümantasyonundaki **test kartları** ile başarılı, başarısız ve 3D Secure senaryolarını deneyin ([TEST-SENARYOLARI.md](TEST-SENARYOLARI.md) → Ödeme).

> **Önemli:** Uç nokta yolları, istek alanları ve imza biçimi iyzico'nun yayımladığı şartnameye göre yazılmıştır, ancak bu ortamda gerçek bir iyzico hesabıyla **uçtan uca test edilmemiştir.** Canlıya geçmeden önce güncel resmi dokümantasyonla (https://docs.iyzico.com) karşılaştırın ve sandbox'ta tüm senaryoları başarıyla tamamlayın. Gerekirse resmi `iyzipay` Node istemcisine geçmek, adaptör arayüzü (`PaymentProvider`) değişmeden mümkündür.

### Canlı ortama geçiş

Canlı mod **iki ayrı anahtar** ister; biri eksikse sistem canlı ödemeyi reddeder:

```
IYZICO_MODE=live
IYZICO_LIVE_ENABLED=true
IYZICO_API_KEY=<canlı api key>
IYZICO_SECRET_KEY=<canlı secret key>
DEMO_MODE=false
```

Ön koşullar:
- iyzico üye işyeri sözleşmesi imzalanmış ve canlı hesap onaylanmış olmalı.
- Sandbox senaryolarının tamamı başarılı olmalı.
- Yasal metinler (özellikle ön bilgilendirme formu ve mesafeli satış sözleşmesi) avukat onaylı ve gerçek işletme bilgileriyle doldurulmuş olmalı.
- Sandbox ve canlı anahtarlar **asla** aynı ortamda karıştırılmamalı; test siparişleri (`is_test`) canlı raporlardan ayrı tutulur.

## İade

Para iadesi iyzico panelinden yapılır. Ardından yönetim panelinde sipariş için **İadeyi kaydet** ile tutar ve iyzico referansı girilir. Uygulama ödeme kuruluşu adına iade başlatmaz.
