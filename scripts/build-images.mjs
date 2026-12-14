/**
 * assets/ altındaki kaynak görselleri web için hazırlar:
 *  - Her görsel için birden fazla genişlikte AVIF + WebP üretir → public/img/...
 *  - src/generated/images.json manifest'ini yazar (boyutlar, genişlikler, bulanık yer tutucu)
 * Çıktılar önbelleklidir: kaynak değişmediyse yeniden kodlanmaz.
 *
 * Kullanım: npm run images
 */
import { readdir, stat, mkdir, writeFile, readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SRC = path.join(root, "assets");
const OUT = path.join(root, "public", "img");
const MANIFEST = path.join(root, "src", "generated", "images.json");
const CANDIDATE_WIDTHS = [400, 640, 960, 1280, 1600, 1920];

async function walk(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await walk(full)));
    else if (/\.(png|jpe?g|webp)$/i.test(entry.name)) out.push(full);
  }
  return out;
}

function widthsFor(w) {
  const list = CANDIDATE_WIDTHS.filter((c) => c < w * 0.92);
  list.push(w);
  return list;
}

async function needsBuild(src, outFile) {
  if (!existsSync(outFile)) return true;
  const [a, b] = await Promise.all([stat(src), stat(outFile)]);
  return a.mtimeMs > b.mtimeMs;
}

async function main() {
  const files = (await walk(SRC)).filter((f) => !f.includes(`${path.sep}brand${path.sep}`));
  const prev = existsSync(MANIFEST) ? JSON.parse(await readFile(MANIFEST, "utf8")) : {};
  const manifest = {};
  let encoded = 0;

  for (const file of files) {
    const rel = path.relative(SRC, file).replace(/\\/g, "/");
    const key = rel.replace(/\.(png|jpe?g|webp)$/i, "");
    // Şeffaf ürün render'ları: boş kenarları kırp, her yöne %3 eşit pay bırak
    let input = file;
    if (/^products\/[^/]+\/hero$/.test(key)) {
      const trimmed = await sharp(file).trim({ threshold: 2 }).png().toBuffer({ resolveWithObject: true });
      const pad = Math.round(Math.max(trimmed.info.width, trimmed.info.height) * 0.03);
      input = await sharp(trimmed.data)
        .extend({ top: pad, bottom: pad, left: pad, right: pad, background: { r: 0, g: 0, b: 0, alpha: 0 } })
        .png()
        .toBuffer();
    }
    const meta = await sharp(input).metadata();
    const width = meta.width;
    const height = meta.height;
    const alpha = Boolean(meta.hasAlpha);
    const widths = widthsFor(width);
    const outDir = path.join(OUT, path.dirname(rel));
    await mkdir(outDir, { recursive: true });
    const base = path.basename(key);

    for (const w of widths) {
      for (const fmt of ["avif", "webp"]) {
        const outFile = path.join(outDir, `${base}-${w}.${fmt}`);
        if (!(await needsBuild(file, outFile))) continue;
        let img = sharp(input).resize({ width: w, withoutEnlargement: true });
        img =
          fmt === "avif"
            ? img.avif({ quality: alpha ? 58 : 52, effort: 5, chromaSubsampling: "4:4:4" })
            : img.webp({ quality: alpha ? 82 : 78, alphaQuality: 90, effort: 5, smartSubsample: true });
        await img.toFile(outFile);
        encoded++;
      }
    }

    // Bulanık yer tutucu (yalnızca opak görseller için)
    let blur = prev[key]?.blur ?? null;
    if (!alpha && (!blur || (await needsBuild(file, path.join(outDir, `${base}-${widths[0]}.webp`))))) {
      const buf = await sharp(input).resize({ width: 20 }).webp({ quality: 40 }).toBuffer();
      blur = `data:image/webp;base64,${buf.toString("base64")}`;
    }
    if (alpha) blur = null;

    manifest[key] = {
      src: `/img/${path.dirname(rel) === "." ? "" : path.dirname(rel) + "/"}${base}`,
      width,
      height,
      widths,
      alpha,
      blur,
    };
  }

  await mkdir(path.dirname(MANIFEST), { recursive: true });
  const sorted = Object.fromEntries(Object.keys(manifest).sort().map((k) => [k, manifest[k]]));
  await writeFile(MANIFEST, JSON.stringify(sorted, null, 1));
  console.log(`images: ${files.length} kaynak, ${encoded} yeni dosya kodlandı → public/img, manifest güncellendi`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
