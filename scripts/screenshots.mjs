/**
 * Görsel QA: sayfaların masaüstü/mobil ekran görüntülerini alır.
 * Kullanım:
 *   node scripts/screenshots.mjs [baseUrl] [outDir] [paths...] [--full] [--scroll=0.5]
 * Örnek: node scripts/screenshots.mjs http://localhost:4000 shots / /urunler/
 */
import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";
import path from "node:path";

const args = process.argv.slice(2);
const flags = Object.fromEntries(
  args
    .filter((a) => a.startsWith("--"))
    .map((a) => {
      const [k, v] = a.replace(/^--/, "").split("=");
      return [k, v ?? "true"];
    }),
);
const pos = args.filter((a) => !a.startsWith("--"));
const base = pos[0] ?? "http://localhost:4000";
const outDir = pos[1] ?? "shots";
const paths = pos.slice(2).length ? pos.slice(2) : ["/"];
const viewports = (flags.vp ?? "desktop,mobile").split(",");
const VP = {
  desktop: { width: 1440, height: 900, deviceScaleFactor: 1 },
  laptop: { width: 1280, height: 760, deviceScaleFactor: 1 },
  mobile: { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
};

await mkdir(outDir, { recursive: true });
const browser = await chromium.launch({ args: ["--use-gl=angle", "--enable-webgl", "--ignore-gpu-blocklist"] });

for (const vpName of viewports) {
  const { width, height, ...rest } = VP[vpName];
  const ctx = await browser.newContext({ viewport: { width, height }, ...rest, reducedMotion: flags.reduced ? "reduce" : "no-preference" });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  for (const p of paths) {
    const url = base.replace(/\/$/, "") + p;
    await page.goto(url, { waitUntil: "networkidle", timeout: 120000 });
    await page.waitForTimeout(Number(flags.wait ?? 2500));
    const name = (p === "/" ? "home" : p.replace(/^\/|\/$/g, "").replace(/\//g, "_")) + `-${vpName}`;
    if (flags.scroll) {
      const stops = flags.scroll.split(",").map(Number);
      for (const s of stops) {
        await page.evaluate((y) => window.scrollTo({ top: y * window.innerHeight, behavior: "instant" }), s);
        await page.waitForTimeout(1400);
        await page.screenshot({ path: path.join(outDir, `${name}-s${s}.png`) });
      }
    }
    if (flags.full) {
      // tüm reveal animasyonlarını tetiklemek için yavaşça kaydır
      await page.evaluate(async () => {
        const h = document.body.scrollHeight;
        for (let y = 0; y < h; y += Math.round(window.innerHeight * 0.6)) {
          window.scrollTo({ top: y, behavior: "instant" });
          await new Promise((r) => setTimeout(r, 260));
        }
        window.scrollTo({ top: 0, behavior: "instant" });
        await new Promise((r) => setTimeout(r, 600));
      });
      await page.screenshot({ path: path.join(outDir, `${name}-full.png`), fullPage: true });
    }
    if (!flags.scroll && !flags.full) await page.screenshot({ path: path.join(outDir, `${name}.png`) });
    console.log(`✓ ${name}${errors.length ? `  (${errors.length} hata)` : ""}`);
    if (errors.length) console.log("  " + errors.slice(0, 6).join("\n  "));
    errors.length = 0;
  }
  await ctx.close();
}
await browser.close();
