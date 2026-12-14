/**
 * Simgeler: BM amblemi (public/brand/monogram.svg — önce: node scripts/build-logo.mjs)
 *  - public/icon.svg          tarayıcı sekmesi (şeffaf)
 *  - public/favicon.ico       32×32 (PNG gömülü ICO)
 *  - public/icon-192/512.png  grafit zemin üzerinde, kenar boşluklu (PWA)
 *  - public/apple-icon.png    180×180, grafit zemin (iOS şeffaflık desteklemez)
 * Kullanım: node scripts/build-icons.mjs
 */
import { copyFile, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const pub = path.join(root, "public");
const markPath = path.join(pub, "brand/monogram.svg");
const svg = await readFile(markPath);
await copyFile(markPath, path.join(pub, "icon.svg"));

const renderMark = (size) => sharp(svg, { density: 1200 }).resize(size, size, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();

async function onBackground(size, scale, bg = "#0e0e0e") {
  const inner = Math.round(size * scale);
  const mark = await renderMark(inner);
  return sharp({ create: { width: size, height: size, channels: 4, background: bg } })
    .composite([{ input: mark, left: Math.round((size - inner) / 2), top: Math.round((size - inner) / 2) }])
    .png({ compressionLevel: 9 })
    .toBuffer();
}

await writeFile(path.join(pub, "icon-192.png"), await onBackground(192, 0.7));
await writeFile(path.join(pub, "icon-512.png"), await onBackground(512, 0.7));
await writeFile(path.join(pub, "apple-icon.png"), await onBackground(180, 0.72));

// ICO: 6 bayt başlık + 16 bayt dizin + PNG verisi (32×32, şeffaf)
const png = await renderMark(32);
const header = Buffer.alloc(6);
header.writeUInt16LE(0, 0);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(1, 4);
const entry = Buffer.alloc(16);
entry.writeUInt8(32, 0);
entry.writeUInt8(32, 1);
entry.writeUInt16LE(1, 4);
entry.writeUInt16LE(32, 6);
entry.writeUInt32LE(png.length, 8);
entry.writeUInt32LE(22, 12);
await writeFile(path.join(pub, "favicon.ico"), Buffer.concat([header, entry, png]));

console.log("icons: icon.svg, favicon.ico, icon-192.png, icon-512.png, apple-icon.png");
