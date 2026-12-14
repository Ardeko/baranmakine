# Baran Makine

Baran Makine'nin Türkçe ve İngilizce kurumsal sitesi. Next.js App Router ile statik HTML, CSS ve JavaScript üretir. İletişim isteğini Apache sunucusunda PHP işler.

## Yerel çalışma

Node.js 24 ve npm ile geliştirilmiştir.

```sh
npm ci
npm run dev
```

Geliştirme adresi [localhost:3000](http://localhost:3000). Ürün görüntüleri, yazı tipleri ve simgeler yerel olarak sunulur. Ana sayfa açılışı 3B sarım sahnesidir. WebGL bulunmadığında veya ziyaretçi hareketi azaltmayı seçtiğinde yerine sabit sarım görseli gösterilir.

## Derleme ve doğrulama

```sh
npm run typecheck
npm run build
npm run preview
```

`npm run build` önce logoları ve AVIF/WebP dosyalarını üretir. Ardından Next.js çıktısını `out/` klasörüne yazar ve Windows'ta statik segment dosyalarının adlarını düzeltir. Önizleme [localhost:4000](http://localhost:4000) adresindedir. Bu sunucu PHP çalıştırmaz. Form için e-posta ve WhatsApp seçeneklerini gösterir.

Uçtan uca testte yerel yanıt taklidi kullanılır. İki terminalde çalıştırın.

```sh
npx playwright install chromium
node scripts/serve.mjs --port=4100 --mock-form
```

```sh
npm run e2e -- http://localhost:4100
npm run shots -- http://localhost:4100 shots / /urunler/ /iletisim/
```

## İçerik ve marka

| İçerik | Kaynak |
| --- | --- |
| Telefon, WhatsApp, adres, saatler ve yol tarifi | `src/content/site.ts` |
| 5 ürün grubu, 12 makine, teknik tablolar ve karşılaştırma | `src/content/products.ts` |
| Arayüz metinleri, dil bağlantıları | `src/i18n/dict.ts`, `src/i18n/routes.ts` |
| Kişisel veriler hakkında bilgilendirme | `src/content/privacy.ts` |
| Altın BM amblemi ve yazı düzeni | `assets/brand/monogram.svg`, `src/components/brand/Logo.tsx` |
| Eski imzalı logonun vektör sürümleri | `scripts/build-logo.mjs`, `public/brand/logo-color.svg` |
| 3B sarım ve giriş | `src/components/home/` |
| Ürün görseli ve atölye fotoğrafları | `assets/products/<id>/hero.png`, `g01.jpg` ve devamı |

Makine kaydı eklerken kalıcı kimlik, her iki dilde adres, teknik bilgiler ve galeri sayısını girin. İlgili klasöre şeffaf ana görüntüyü ve numaralandırılmış fotoğrafları koyun. `npm run images`, `npm run og` ve `npm run build` komutlarını sırasıyla çalıştırın. Paylaşım görüntüleri için Playwright Chromium gerekir.

Ürünlerin ana görselleri eski fotoğraflardan yapay zekâ desteğiyle yeniden işlenmiştir. Atölye galerileri orijinal fotoğrafları içerir. Yakın planlar ve [ana sayfadaki sarım görseli](docs/hero.md) temsilidir. Ürün teknik verileri, özellikle şarnel haddelerinin açıklaması, İngilizce teknik terimler ve KVKK metni şirketin son incelemesine tabidir.

## Önizleme (Cloudflare)

Müşteri onayı için site Cloudflare Workers üzerinde statik olarak yayınlanır. Bu sürüm arama motorlarına kapalıdır. Yayın ayarı `wrangler.jsonc` dosyasındadır. Oradaki `name` alanı paneldeki Worker adıyla aynı olmalıdır.

| Ayar | Değer |
| --- | --- |
| Build command | `NEXT_PUBLIC_SITE_PREVIEW=1 npm run build` |
| Deploy command | `npx wrangler deploy` |
| Path | `/` |

`NEXT_PUBLIC_SITE_PREVIEW=1` ile yapılan derlemede tüm sayfalar `noindex` olur, `robots.txt` her şeyi engeller ve `_headers` dosyası `X-Robots-Tag` başlığını ekler. PHP form işleyicisi ve `.htaccess` çıktıdan çıkarılır. Form bu yüzden önizlemede e-posta ve WhatsApp seçeneklerini gösterir. Node sürümü `.node-version` dosyasından okunur. Canlı sunucu için yapılan derlemede bu değişkeni ayarlamayın.

## Sunucuya kurulum

- `out/` içeriğini gizli `.htaccess` dosyasıyla birlikte web köküne koyun. Kaynak dosyaları ve geliştirme araçlarını sunucuya yüklemeyin.
- Apache için `mod_rewrite`, alan adında geçerli SSL ve PHP tarafında `mbstring` ile `mail()` gerekir. Eski ürün adreslerinin yönlendirme kuralları `public/.htaccess` dosyasındadır. HTTPS yönlendirmesi sunucuya göre yapılandırılır.
- Alan adı `https://www.kuyumcuelaletleri.com` olarak ayarlı. Formun alıcı ve gönderici adresleri `public/api/contact.php` içinde tanımlanır. Başka bir form hizmeti kullanılırsa `NEXT_PUBLIC_FORM_ENDPOINT` derlemeden önce ayarlanabilir. Başarılı yanıtın JSON gövdesi `{"ok":true}` olmalıdır.
- Yayına alırken hosting üzerindeki e-posta teslimatını ve yol tarifinde açılan konumu kontrol edin. Çalışma saatleri 08.30–17.00 olarak belirtilmiştir. Çalışma günleri bildirilmediği için gün bilgisi eklenmemiştir.
