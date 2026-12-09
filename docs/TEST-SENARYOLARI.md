# Test senaryoları

## Otomatik testler

```powershell
npm test        # Vitest — 34 test
npm run lint    # TypeScript tip denetimi
npm run build   # production derlemesi
```

| Dosya | Kapsam |
|---|---|
| `tests/pricing.test.ts` | Sunucu tarafı fiyatlama, varyant fiyatı, satılamayan (konsept/prototip/taslak) ürünlerin reddi, adet sınırı, kargo |
| `tests/order-status.test.ts` | Durum makinesi: ödeme doğrulanmadan üretime geçilemez, geri gidiş ve istisna durumları |
| `tests/payments.test.ts` | iyzico sandbox/canlı ayrımı, canlı mod çift onay, retrieve doğrulaması (tutar, para birimi, sipariş eşleşmesi) |
| `tests/money-metrics.test.ts` | TL ↔ kuruş, KDV payı, katkı marjı ve birim ekonomisi, Türkçe slug |
| `tests/validation.test.ts` | Ödeme, adres, profesyonel talep ve takip formu şemaları |

## Elle test — mağaza

Her senaryoda beklenen sonucu işaretleyin. `DEMO_MODE=true` iken siparişler TEST olarak kaydedilir.

### Katalog
- [ ] `/objeler`: kategori, koleksiyon, malzeme, hazırlık durumu filtreleri ve sıralama URL'ye yansıyor; geri tuşu filtreyi koruyor
- [ ] Ürün kartında üzerine gelince ikinci görsel görünüyor; dokunmatik cihazda bozulma yok
- [ ] Ürün detayında varyant değiştirince görseller, fiyat ve SKU değişiyor
- [ ] MONOLITH (prototip) ve SPECTRUM (konsept) sayfalarında satın alma düğmesi yerine talep formu var
- [ ] Ölçek diyagramı ürün ölçüleriyle orantılı
- [ ] Tüm konsept görsellerde “Konsept görsel” etiketi var

### Sepet ve ödeme
- [ ] Sepete ekle → çekmece açılıyor, odak çekmecede, `Esc` kapatıyor, odak düğmeye dönüyor
- [ ] Adet artır/azalt, kaldır; sayfa yenilenince sepet korunuyor
- [ ] `/sepet` ve `/odeme` toplamları aynı; kargo ve KDV notu doğru
- [ ] Zorunlu yasal onay kutuları işaretlenmeden sipariş verilemiyor; pazarlama kutusu varsayılan olarak boş ve zorunlu değil
- [ ] Geçersiz posta kodu / telefon / e-posta alan bazında hata gösteriyor
- [ ] Sipariş → `/siparis/basarili?no=KRL-…`; e-posta servisi kapalıysa bunun açıkça yazdığı görülüyor
- [ ] Siparişi onayla düğmesine iki kez hızlı tıklamak tek sipariş oluşturuyor
- [ ] Başka sekmede fiyat değiştirildikten sonra eski sepetle ödeme → “fiyatlar güncellendi” uyarısı, sipariş oluşmuyor
- [ ] `/siparis-takibi`: doğru numara + e-posta durumu gösteriyor; yanlış e-posta “bulunamadı” diyor (siparişin varlığını sızdırmıyor)

### API kötüye kullanım (terminalden)
- [ ] Başka origin'den `POST /api/checkout` → **403**
- [ ] Yanlış `expectedTotal` → **409**, sipariş oluşmuyor
- [ ] Konsept/prototip ürün id'si ile ödeme → reddediliyor
- [ ] 10 dakikada 7. ödeme isteği → **429**
- [ ] `/api/admin/files/<id>` oturumsuz → **401**

### Formlar
- [ ] İletişim, bülten, ilgi formu, profesyonel talep formu başarı ve hata durumları
- [ ] Profesyonel formu: 10 MB üstü dosya, `.exe` adı `.pdf` yapılmış dosya → reddediliyor

### Erişilebilirlik ve görünüm
- [ ] Yalnız klavye ile ana sayfadan ödeme tamamlanabiliyor; odak halkası her yerde görünür
- [ ] Ekran okuyucu: düğme ve görsellerin adları anlamlı
- [ ] İşletim sisteminde “hareketi azalt” açıkken animasyonlar kapalı
- [ ] 375 px, 768 px, 1280 px, 1920 px genişliklerde yatay kaydırma yok
- [ ] Türkçe karakterler (ğ, ı, İ, ş, ç, ö, ü) dört fontta da doğru

## Elle test — yönetim paneli

- [ ] `/admin` oturumsuz → `/admin/giris`
- [ ] Yanlış parola 5 kez → 15 dakika kilit
- [ ] Pano: test siparişleri varsayılan olarak metriklere dahil değil; “Sistem durumu” Supabase/iyzico/e-posta durumunu doğru gösteriyor
- [ ] Sipariş detayı: ödeme doğrulanmadan “Üretimde” durumuna geçilemiyor
- [ ] **Ödemeyi doğrula**: referans ve onay kutusu olmadan reddediliyor; aynı referans ikinci kez “zaten kayıtlı” diyor
- [ ] Ödeme sonrası üretim emri oluşturma → `/admin/uretim/<id>` yazdırma görünümü (tarayıcıdan Yazdır) tek sayfa ve okunaklı
- [ ] Ürün düzenleme: fiyat/maliyet değişikliği denetim kaydında görünüyor; `approved` olmayan ürün mağazada satılamıyor
- [ ] Kârlılık sayfası: katkı marjı ve net kâr ayrı gösteriliyor; maliyeti girilmemiş ürünler işaretli
- [ ] İçerik: ana sayfa metni değişikliği siteye yansıyor; yasal metin sürümü güncelleniyor
- [ ] Talepler: durum değişikliği ve not kaydı; yüklenen dosya yalnızca indirme olarak açılıyor
- [ ] Denetim kaydı tüm bu işlemleri listeliyor

## Ödeme sağlayıcı (iyzico sandbox)

[ODEME.md](ODEME.md) adımlarından sonra:

- [ ] Başarılı kart → sipariş “Ödeme doğrulandı”, `payments` kaydı mode = sandbox
- [ ] Başarısız kart → sipariş ödendi olmuyor, `/siparis/hata`
- [ ] 3D Secure iptali → ödendi olmuyor
- [ ] Callback URL'yi tarayıcıda elle sahte `token` ile açmak → ödendi olmuyor
- [ ] Aynı callback'in iki kez gelmesi → tek ödeme kaydı
- [ ] `IYZICO_MODE=live` ama `IYZICO_LIVE_ENABLED=false` → ödeme başlatılmıyor, panelde uyarı
