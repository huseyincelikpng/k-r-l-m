# Canlıya geçiş kontrol listesi

Bu liste bir yol göstericidir, hukuki veya mali danışmanlık değildir. Aşağıdaki hukuki ve mali maddeler **avukat ve mali müşavir** ile birlikte tamamlanmalıdır.

## 1. İşletme ve hukuk

- [ ] İşletme türü (şahıs / limited / anonim) ve vergi kaydı tamamlandı
- [ ] Ticaret unvanı, vergi dairesi ve numarası, MERSİS no (varsa), açık adres, telefon, e-posta, KEP adresi belirlendi
- [ ] Bu bilgiler yönetim paneli → İçerik → “İletişim ve sosyal medya” bölümüne ve “Yasal metinler” altındaki tüm belgelerde (özellikle Satıcı bilgileri) köşeli parantezli alanlara girildi; sitede hiçbir köşeli parantezli alan kalmadı
- [ ] **Ön bilgilendirme formu** ve **mesafeli satış sözleşmesi** avukat tarafından incelendi ve onaylandı
- [ ] **Cayma hakkı:** Ürünlerin sipariş üzerine üretilmesi tek başına cayma hakkını ortadan kaldırmaz. Standart katalog ürünlerinde cayma hakkı tanınır; yalnızca gerçekten kişiye özel (özel ölçü, renk, kişiselleştirme) siparişlerde istisna uygulanabilir. İstisnanın kapsamı avukatla netleştirildi ve sözleşmeye doğru yansıtıldı
- [ ] KVKK aydınlatma metni, gizlilik ve çerez politikaları incelendi; veri işleme envanteri ve saklama süreleri belirlendi
- [ ] VERBİS kayıt yükümlülüğü değerlendirildi
- [ ] Yurt dışına veri aktarımı (Supabase/e-posta/barındırma sunucularının bölgesi) hukuki açıdan değerlendirildi
- [ ] Ticari elektronik ileti (pazarlama e-postası) için onay süreci ve İYS kaydı değerlendirildi; pazarlama izni sipariş şartı değil (mevcut tasarımda böyle)
- [ ] Teslimat ve iade politikası gerçek kargo firması ve sürelerle güncellendi
- [ ] Marka tescil durumu ve alan adı kontrol edildi

## 2. Mali

- [ ] Mali müşavir ile fatura/e-Arşiv düzeni belirlendi (uygulama fatura kesmez)
- [ ] KDV oranları ürün bazında doğrulandı; fiyatlar KDV dahil girildi
- [ ] Ürün maliyetleri (malzeme, işçilik, paketleme, ödeme komisyonu, kargo) yönetim panelinde gerçek değerlerle girildi; kârlılık ekranındaki katkı marjı makul
- [ ] iyzico komisyon oranı ve para geçiş süresi biliniyor
- [ ] Demo fiyatlar gerçek fiyatlarla değiştirildi

## 3. Ödeme

- [ ] iyzico üye işyeri başvurusu onaylandı
- [ ] Sandbox senaryolarının tamamı geçti ([TEST-SENARYOLARI.md](TEST-SENARYOLARI.md))
- [ ] Canlı anahtarlar yalnızca barındırma platformunun gizli değişkenlerine girildi
- [ ] `IYZICO_MODE=live`, `IYZICO_LIVE_ENABLED=true`
- [ ] Gerçek bir kartla küçük tutarlı canlı sipariş + iade denemesi yapıldı

## 4. Teknik

- [ ] Supabase production projesi kuruldu; migration'lar çalıştırıldı; demo seed **çalıştırılmadı** veya demo ürünler kaldırıldı
- [ ] Yönetici hesabı oluşturuldu, MFA açık; başka yönetici yoksa ikinci bir kurtarma yöneticisi tanımlandı
- [ ] Supabase yedekleme planı belirlendi
- [ ] `SESSION_SECRET` production için yeniden üretildi (geliştirme değeri kullanılmıyor)
- [ ] `NEXT_PUBLIC_SITE_URL` gerçek alan adı; HTTPS etkin
- [ ] E-posta servisi bağlandı (`EMAIL_PROVIDER=resend`), gönderici alan adı SPF/DKIM ile doğrulandı, `STUDIO_NOTIFY_EMAIL` tanımlı; test e-postası alındı
- [ ] Çok sunuculu ortamda hız sınırlayıcı paylaşımlı depoya taşındı (gerekirse)
- [ ] `DEMO_MODE=false` — bu adım en son yapılır; site indekslemeye açılır, siparişler TEST olarak işaretlenmez
- [ ] Google Search Console'a site ve sitemap eklendi
- [ ] Hata izleme ve çalışma süresi izleme kuruldu (isteğe bağlı)

## 5. İçerik

- [ ] Tüm konsept SVG görseller gerçek ürün fotoğraflarıyla değiştirildi; gerçek fotoğrafı olmayan ürün satışa açılmadı
- [ ] Ürün ölçüleri, ağırlıkları ve üretim süreleri gerçek prototiplerle doğrulandı
- [ ] Hazırlık durumu yalnızca gerçekten üretilebilir ürünlerde `approved`
- [ ] Stüdyo, malzeme ve bakım metinleri gözden geçirildi
- [ ] Sahte yorum, sahte stok azlığı, sahte indirim veya sahte sınırlı üretim ifadesi yok
- [ ] İngilizce içerik yayınlanacaksa çevrildi

## 6. Operasyon

- [ ] Atölye/üretici ile üretim süresi, kalite kontrol ve teslim alma süreci yazılı olarak netleşti
- [ ] Kargo firması anlaşması, kırılmaya karşı paketleme ve sigorta
- [ ] Sipariş alındığında kim, ne kadar sürede ödeme bağlantısı gönderecek — sorumlu belirlendi
- [ ] Hasarlı teslimat, gecikme ve cayma talepleri için yanıt şablonları hazır
- [ ] Ekip [TEST-SENARYOLARI.md](TEST-SENARYOLARI.md) içindeki yönetim paneli senaryolarını bir kez baştan sona uyguladı
