/**
 * Derlenmiş site için uçtan uca duman testi (Playwright).
 * Önce: npm run build && node scripts/serve.mjs --port=4100 --mock-form
 * Kullanım: node scripts/e2e.mjs [baseUrl]
 */
import { chromium } from "playwright";

const base = (process.argv[2] ?? "http://localhost:4000").replace(/\/$/, "");
if (!["localhost", "127.0.0.1", "[::1]"].includes(new URL(base).hostname)) throw new Error("Test formu yalnızca yerel önizleme sunucusunda kullanılabilir.");
const results = [];
const check = (name, ok, extra = "") => {
  results.push({ name, ok });
  console.log(`${ok ? "✓" : "✗"} ${name}${extra ? `  — ${extra}` : ""}`);
};

const browser = await chromium.launch();
const errors = [];
const desktop = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await desktop.newPage();
page.on("pageerror", (e) => errors.push(`${page.url()} :: ${e.message}`));
page.on("console", (m) => m.type() === "error" && !m.location().url.includes("/olmayan-sayfa/") && errors.push(`${page.url()} :: ${m.text()}`));

// 1) Ana sayfa TR
let res = await page.goto(`${base}/`, { waitUntil: "load" });
check("TR ana sayfa 200", res.status() === 200);
check("TR h1 metni", (await page.locator("h1").first().getAttribute("aria-label"))?.includes("Altına biçim veren"));
check("html lang=tr", (await page.getAttribute("html", "lang")) === "tr");
const hero = page.locator('main section').first();
await page.locator('section[data-animated="true"] canvas').first().waitFor({state:"visible",timeout:12000});
const startX = (await hero.locator("canvas").first().boundingBox()).x;
check("Girişte 3B sarım görünür", startX > 440);
for (const step of [.48, .97, 0]) {
  await hero.evaluate((element, progress) => window.scrollTo({top:progress * (element.clientHeight - innerHeight),behavior:"instant"}),step);
  await page.waitForTimeout(700);
  const x = (await hero.locator("canvas").first().boundingBox()).x;
  if (step === .48) check("Kaydırınca şarnel merkeze ilerliyor", x < startX - 70 && x > 300);
  if (step === .97) check("Sarım sonuç yazısı açıldı", Math.abs(x - 310) < 45 && await page.getByText("Bir şeritten", {exact:false}).first().evaluate(e => Number(getComputedStyle(e).opacity)>.9));
  if (step === 0) check("Yukarı kaydırınca girişe döner", Math.abs(x - startX)<3);
}
await page.getByRole("button", { name: "Sonraki görsel" }).click();
check("Açılış görseli ve kategori değişti", await page.locator('#main section').first().getByRole("link", { name: /Astar kesme/ }).isVisible());
await page.getByRole("button", { name: "Önceki görsel" }).click();
await page.getByRole("button", { name: "Sarımı İzle" }).click();
await page.locator("dialog canvas").waitFor({state:"visible", timeout:10000});
check("WebGL sahnesi açıldı", (await page.locator("dialog canvas").count()) === 1);
await page.getByRole("button", { name: "Duraklat" }).click();
await page.getByRole("slider").press("End");
check("Sarım sonucu", await page.getByText("İçi boş şarnel kesime hazırdır.").isVisible());
await page.keyboard.press("Escape");
check("Sarım oynatıcısı kapandı", !(await page.locator("dialog[open]").count()));

// 2) Ana sayfa EN
res = await page.goto(`${base}/en/`, { waitUntil: "load" });
check("EN ana sayfa 200", res.status() === 200);
check("html lang=en", (await page.getAttribute("html", "lang")) === "en");
check("EN h1 metni", (await page.locator("h1").first().getAttribute("aria-label"))?.includes("The precision"));

// 3) Dil değiştirici eşlemesi
await page.goto(`${base}/urunler/astar-kesme-makasi/`, { waitUntil: "load" });
const alt = await page.locator('header a[hreflang="en"]').first().getAttribute("href");
check("Dil değiştirici ürün eşlemesi", alt === "/en/products/strip-cutting-shear/", alt);
check("Ürün sayfası canonical", (await page.locator('link[rel="canonical"]').getAttribute("href"))?.endsWith("/urunler/astar-kesme-makasi/"));
check("hreflang alternatifleri", (await page.locator('link[rel="alternate"][hreflang]').count()) >= 3);
check("Ürün JSON-LD", (await page.locator('script[type="application/ld+json"]').allTextContents()).some((t) => t.includes('"@type":"Product"')));

// 4) Teklif çubuğu kaydırınca görünür
await page.mouse.wheel(0, 1400);
await page.waitForTimeout(1200);
check("Teklif çubuğu görünür", await page.getByText(/Teklif iste/).last().isVisible());

// 5) Galeri ışık kutusu
await page.locator("#gallery-title").scrollIntoViewIfNeeded();
await page.waitForTimeout(800);
await page.locator('button[aria-label^="Büyüt"]').first().click();
await page.waitForTimeout(600);
check("Işık kutusu açıldı", await page.locator('[role="dialog"]').isVisible());
await page.keyboard.press("ArrowRight");
await page.waitForTimeout(500);
check("Işık kutusu sonraki", (await page.locator('[role="dialog"] p.tabular-nums').textContent())?.trim().startsWith("2"));
await page.keyboard.press("Escape");
await page.waitForTimeout(600);
check("Işık kutusu kapandı", (await page.locator('[role="dialog"]').count()) === 0);

// 6) Ürün filtreleri
await page.goto(`${base}/urunler/`, { waitUntil: "load" });
await page.waitForTimeout(800);
check("Ürün sayısı 12", (await page.locator("main ul > li a[href^='/urunler/']").count()) === 12);
await page.getByRole("button", { name: /Şarnel Sarma/ }).click();
await page.waitForTimeout(1200);
check("Filtre: Şarnel Sarma = 2", (await page.locator("main ul > li a[href^='/urunler/']").count()) === 2);
await page.goto(`${base}/urunler/#testere`, { waitUntil: "load" });
await page.waitForTimeout(1200);
check("Hash ön seçimi: #testere = 2", (await page.locator("main ul > li a[href^='/urunler/']").count()) === 2);

await page.mouse.move(720, 45);
await page.waitForTimeout(600);
await page.locator('nav[aria-label="Ana menü"]').first().getByRole("link", { name: "Makineler", exact: true }).click();
await page.waitForTimeout(850);
check("Makineler bağlantısı filtreyi sıfırlar", (await page.locator("main ul > li a[href^='/urunler/']").count()) === 12);

// 7) İletişim formu
await page.goto(`${base}/iletisim/`, { waitUntil: "load" });
await page.waitForTimeout(600);
await page.getByRole("button", { name: "Gönder" }).click();
check("Boş form uyarısı", (await page.locator('form [role="alert"]').textContent())?.includes("zorunlu"));
await page.fill('input[name="name"]', "Test Kullanıcı");
await page.fill('input[name="phone"]', "05001112233");
await page.fill('textarea[name="message"]', "Şarnel sarma makinesi hakkında bilgi almak istiyorum.");
await page.getByRole("button", { name: "Gönder" }).click();
check("Onay kutusu uyarısı", (await page.locator('form [role="alert"]').textContent())?.includes("onay"));
await page.check('input[name="consent"]');
await page.waitForTimeout(2600);
await page.getByRole("button", { name: "Gönder" }).click();
await page.waitForTimeout(1500);
check("Form gönderildi (mock)", await page.getByText(/Mesajınız bize ulaştı/).isVisible());

// 8) 404
res = await page.goto(`${base}/olmayan-sayfa/`, { waitUntil: "load" });
check("404 durum kodu", res.status() === 404);
check("404 içerik", (await page.locator("h1").textContent())?.includes("kesimden"));

// 9) Masaüstü menüsü ve makine grupları
await page.goto(`${base}/`, { waitUntil: "load" });
const mainMenu = page.locator('nav[aria-label="Ana menü"]').first();
const bar = page.locator("body > header");
await page.locator('section[data-animated="true"] canvas').first().waitFor();
const height = (await bar.boundingBox()).height;
await page.mouse.move(710, 700);
await page.locator("#makineler").scrollIntoViewIfNeeded();
await page.waitForTimeout(800);
check("Kaydırınca sabit menü daralır", (await bar.boundingBox()).height < height);
check("Cetvel ve bölüm adı", await bar.getByText("Makine grupları", { exact: true }).isVisible());
await page.mouse.move(720, 44);
await page.waitForTimeout(600);
await mainMenu.getByRole("link", { name: "Makineler", exact: true }).hover();
check("Ürün paneli açıldı", await page.locator("#machine-panel").isVisible());
check("Panelde 5 grup", (await page.locator("#machine-panel li").count()) === 5);
await page.keyboard.press("Escape");
await page.locator("#machine-panel").waitFor({ state: "hidden", timeout: 2000 }).catch(() => {});
check("Escape paneli kapattı", !(await page.locator("#machine-panel").isVisible()));

// 10) Mobil gezinme ve filtreleme
const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
const m = await mobile.newPage();
m.on("pageerror", (e) => errors.push(`(mobil) ${m.url()} :: ${e.message}`));
await m.goto(`${base}/`, { waitUntil: "load" });
await m.locator('section[data-animated="true"] canvas').first().waitFor();
check("Mobilde 3B sahne", await m.locator('section canvas').first().isVisible());
await m.getByRole("button", { name: "Menüyü aç" }).click();
await m.waitForTimeout(900);
check("Mobil menü açıldı", await m.locator("#mobile-nav[open]").isVisible());
await m.locator("#mobile-nav[open]").getByRole("link", { name: /Makineler/ }).first().click();
await m.waitForURL(/\/urunler\/$/, { timeout: 10000 }).catch(() => {});
check("Mobil menüden gezinme", m.url().endsWith("/urunler/"), m.url());
await m.waitForTimeout(800);
check("Gezinmeden sonra menü kapandı", (await m.locator("#mobile-nav[open]").count()) === 0);

await m.locator('main select[aria-label="Makineler"]').selectOption("testere");
await m.waitForTimeout(900);
check("Mobil grupta iki testere", (await m.locator("main ul > li a[href^='/urunler/']").count()) === 2);
await m.getByRole("button", { name: "Modelleri karşılaştır" }).click();
check("Karşılaştırma seçili gruba göre açıldı", (await m.locator("dialog[open] h3").count()) === 2 && (await m.locator("dialog[open] select").first().inputValue()).includes("testere"));
await m.locator("dialog[open] select").first().selectOption("astar-standart");
check("Karşılaştırma özellikleri yenilendi", await m.locator("dialog[open]").getByText("Maks. astar kalınlığı").isVisible());
await m.keyboard.press("Escape");

await page.goto(`${base}/urunler/astar-kesme-makasi/`);
await page.getByRole("link", { name: "Teklif Al", exact: true }).first().click();
await page.waitForURL("**/iletisim/?urun=astar-standart#teklif");
await page.waitForTimeout(700);
check("Teklifte ürün seçili", await page.locator('select[name="productId"]').inputValue() === "astar-standart");
const productSelect = page.locator('select[name="productId"]');
const choice = await productSelect.locator("option").evaluateAll(options => options.map(o => o.value).find(id => id && id !== "astar-standart"));
await productSelect.selectOption(choice);
const langLink = page.locator('header a[hreflang="en"]').first();
await page.waitForFunction(id => document.querySelector('header a[hreflang="en"]').href.includes("product=" + id), choice, { timeout: 3000 });
check("Elle seçilen model dil bağlantısına taşındı", (await langLink.getAttribute("href")) === "/en/contact/?product=" + choice + "#teklif");
check("İletişim ve çalışma saati", (await page.locator("main").innerText()).includes("08:30 – 17:00") && (await page.locator("footer").innerText()).includes("Muhtarbey Sanayi Sitesi D. No: 18"));
check("Harita isteğe bağlı", await page.locator("iframe").count() === 0);
const target = await page.locator('a[href*="/maps/dir/"]').first().getAttribute("href");
check("Yol tarifi güncel", new URL(target).searchParams.get("destination").includes("Yenidoğan Mahallesi Uluyol Caddesi, Muhtarbey Sanayi Sitesi D. No: 18"));
await page.route("**/api/contact.php", route => route.fulfill({ json: { ok: false, error: "mail" } }));
await page.fill('input[name="name"]', "Test Kullanıcı");
await page.fill('input[name="email"]', "qa@example.com");
await page.fill('textarea[name="message"]', "Test mesajı");
await page.check('input[name="consent"]');
await page.getByRole("button", {name: "Gönder", exact: true}).click();
const backup = page.locator('form a[href^="https://wa.me"]');
await backup.waitFor();
check("Mesaj iki alternatif kanalda korunuyor", (await backup.getAttribute("href")).includes(encodeURIComponent("Test mesajı")) && (await page.locator("form a[href^='mailto:']").getAttribute("href")).includes(encodeURIComponent("Test mesajı")));
const still = await browser.newPage({ reducedMotion: "reduce", viewport: { width: 360, height: 720 } });
await still.goto(base + "/");
await still.waitForTimeout(900);
check("Hareket azaltma tercihinde sabit görsel", (await still.locator('section canvas').count()) === 0 && await still.locator('main section').first().locator('picture img').first().evaluate(el => el.naturalWidth>0));
check("Beklenmeyen tarayıcı hatası yok", errors.length === 0);

await browser.close();
const failed = results.filter((r) => !r.ok).length;
console.log(`\n${results.length - failed}/${results.length} kontrol geçti.`);
if (errors.length) {
  console.log(`\nKonsol/sayfa hataları (${errors.length}):`);
  for (const e of [...new Set(errors)].slice(0, 15)) console.log("  - " + e);
}
process.exit(failed ? 1 : 0);
