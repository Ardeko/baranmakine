/**
 * Open Graph görselleri (1200×630) → public/og/*.jpg
 * Ürün render'larını ve marka tipografisini kullanır. Playwright (Chromium) gerektirir.
 * Kullanım: node scripts/build-og.mjs   (önce: npm run images)
 */
import { chromium } from "playwright";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const manifest = JSON.parse(await readFile(path.join(root, "src/generated/images.json"), "utf8"));
const outDir = path.join(root, "public/og");
await mkdir(outDir, { recursive: true });

// Ürün listesi: TS kaynağından ad/varyant/slogan alanlarını basitçe ayıkla
const src = await readFile(path.join(root, "src/content/products.ts"), "utf8");
const products = [...src.matchAll(/id: "([^"]+)",\s*legacyId[\s\S]*?name: L\("([^"]+)", "([^"]+)"\),(?:\s*variant: L\("([^"]+)", "([^"]+)"\),)?\s*tagline: L\("([^"]+)", "([^"]+)"\)/g)].map(
  (m) => ({ id: m[1], name: { tr: m[2], en: m[3] }, variant: m[4] ? { tr: m[4], en: m[5] } : null, tagline: { tr: m[6], en: m[7] } }),
);

async function dataUrl(key, width = 960) {
  const e = manifest[key];
  const w = [...e.widths].reverse().find((x) => x <= width) ?? e.widths[0];
  const file = path.join(root, "public", `${e.src}-${w}.webp`);
  const png = await sharp(await readFile(file)).png().toBuffer();
  return `data:image/png;base64,${png.toString("base64")}`;
}

async function fontFace(family, file, style, weight, range) {
  const data = await readFile(path.join(root, "node_modules", file));
  return `@font-face{font-family:'${family}';font-style:${style};font-weight:${weight};unicode-range:${range};src:url(data:font/woff2;base64,${data.toString("base64")}) format("woff2")}`;
}
const fonts = "<style>" + (await Promise.all(["latin","latin-ext"].flatMap(subset => {
  const range = subset === "latin" ? "U+0000-00FF,U+0131,U+2000-206F" : "U+0100-0130,U+0132-02FF,U+1E00-1EFF";
  return [
    fontFace("Inter", `@fontsource-variable/inter/files/inter-${subset}-wght-normal.woff2`, "normal", "100 900", range),
    fontFace("Instrument Serif", `@fontsource/instrument-serif/files/instrument-serif-${subset}-400-italic.woff2`, "italic", "400", range),
  ];
}))).join("") + "</style>";
const logoSvg = await readFile(path.join(root, "public/brand/monogram.svg"));
const mark = `<img src="data:image/svg+xml;base64,${logoSvg.toString("base64")}" alt="" height="56"><div>BARAN<span>MAKİNE</span></div>`;
function page({ eyebrow, title, em, sub, image, imageMode }) {
  return `<!doctype html><html><head><meta charset="utf-8">${fonts}<style>
  *{margin:0;box-sizing:border-box}
  body{width:1200px;height:630px;background:#0e0e0e;color:#fff;font-family:Inter,sans-serif;overflow:hidden;position:relative}
  .glow{position:absolute;inset:0;background:radial-gradient(55% 70% at 78% 55%,rgba(212,174,106,.22),transparent 70%)}
  .brand{position:absolute;left:72px;top:58px;display:flex;gap:12px;align-items:center;font-size:28px;font-weight:770;line-height:1;letter-spacing:.055em}
  .brand span{display:block;font-size:14px;font-weight:540;letter-spacing:.56em;margin-top:5px}
  .copy{position:absolute;left:72px;bottom:78px;width:560px}
  .eyebrow{font-size:15px;font-weight:600;letter-spacing:.22em;text-transform:uppercase;color:#d4ae6a}
  h1{margin-top:18px;font-family:Inter,sans-serif;font-weight:600;font-size:64px;line-height:1.0;letter-spacing:-.045em}
  h1 em{font-family:'Instrument Serif',serif;font-weight:400;color:#d9b46c;letter-spacing:-.01em}
  p{margin-top:18px;font-size:22px;line-height:1.4;color:rgba(255,255,255,.6)}
  .img{position:absolute;right:40px;top:50%;transform:translateY(-50%);width:560px;height:500px;display:flex;align-items:center;justify-content:center}
  .img img{max-width:100%;max-height:100%;filter:drop-shadow(0 30px 40px rgba(0,0,0,.55))}
  .cover{position:absolute;right:0;top:0;width:640px;height:630px;-webkit-mask-image:linear-gradient(90deg,transparent,#000 35%)}
  .cover img{object-position: 88% center;width:100%;height:100%;object-fit:cover}
  .url{position:absolute;right:56px;bottom:40px;font-size:16px;color:rgba(255,255,255,.4);letter-spacing:.02em}
  </style></head><body><div class="glow"></div>
  ${imageMode === "cover" ? `<div class="cover"><img src="${image}"></div>` : `<div class="img"><img src="${image}"></div>`}
  <div class="brand">${mark}</div>
  <div class="copy"><div class="eyebrow">${eyebrow}</div><h1>${title}${em ? ` <em>${em}</em>` : ""}</h1>${sub ? `<p>${sub}</p>` : ""}</div>
  <div class="url">kuyumcuelaletleri.com</div></body></html>`;
}

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
const pg = await ctx.newPage();

async function render(name, html) {
  await pg.setContent(html, { waitUntil: "load" });
  await pg.evaluate(() => document.fonts.ready);
  const buf = await pg.screenshot({ type: "png" });
  await writeFile(path.join(outDir, `${name}.jpg`), await sharp(buf).jpeg({ quality: 86, mozjpeg: true }).toBuffer());
  console.log("og:", name);
}

const coils = await dataUrl("editorial/hero-sarim", 1920);
await render(
  "og-tr",
  page({ eyebrow: "Baran Makine · 1979'dan beri", title: "Altına biçim veren", em: "hassasiyet.", sub: "Kuyumcu makineleri ve el aletleri — İstanbul'da tasarlandı ve üretildi.", image: coils, imageMode: "cover" }),
);
await render(
  "og-en",
  page({ eyebrow: "Baran Makine · Since 1979", title: "The precision that", em: "shapes gold.", sub: "Jewelry machinery and hand tools — designed and built in Istanbul.", image: coils, imageMode: "cover" }),
);
for (const p of products) {
  const img = await dataUrl(`products/${p.id}/hero`, 960);
  for (const l of ["tr", "en"]) {
    await render(
      `${p.id}-${l}`,
      page({ eyebrow: l === "tr" ? "Baran Makine" : "Baran Makine · Istanbul", title: p.name[l], em: p.variant?.[l] ?? "", sub: p.tagline[l], image: img }),
    );
  }
}
await browser.close();
console.log(`${products.length * 2 + 2} OG görseli üretildi → public/og`);
