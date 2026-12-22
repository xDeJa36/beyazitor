# Beyazıtör Web v2

Python/Node/terminal gerektirmeyen statik site. Vercel'de **Other** preset ile yayınlanır.

## GitHub güncelleme
1. ZIP'i bilgisayarda çıkar.
2. İçindeki `index.html`, `style.css`, `app.js`, `vercel.json`, `README.md` ve `assets` klasörünü GitHub deposunun ana dizinine yükle.
3. Aynı isimli dosyalar varsa GitHub değişiklikleri güncellemek isteyebilir; onayla.
4. Commit changes.

## Vercel
GitHub bağlantısı aktifse commit sonrası Vercel otomatik yeni deployment başlatır. Deploy tamamlanınca mevcut site adresini yenile.

## Bu sürüm
- Kullanıcının sağladığı Beyazıtör görseli `assets/beyazitor-gece.webp` olarak kullanılır.
- Arka plan müziği, tarayıcıda Web Audio API ile oluşturulan özgün sözsüz ambient ses döngüsüdür. Kullanıcı düğmeye basınca açılır.
- Wikipedia araması Wikimedia REST API üzerinden canlı yapılır; internet bağlantısı gerekir.
- Tahmin oyunu daha uzun soru listesi ve küçük örnek aday havuzu kullanır. Bu henüz milyonlarca kayıtlı, tam Akinator motoru değildir.
- Wikipedia içerikleri ilgili madde bağlantılarıyla gösterilir. Wikimedia API'leri kullanım politikalarına uygun kullanılmalıdır.

## Kaynak ve atıf
Wikimedia REST API dokümantasyonu: https://www.mediawiki.org/wiki/Wikimedia_REST_API
Cross-site requests: https://www.mediawiki.org/wiki/API:Cross-site_requests
