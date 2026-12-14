/**
 * Baran Makine logosu — eski logonun revizyonu, tamamen vektör.
 *  - Kırmızı çerçeveli beyaz kutu + lacivert derinlik (3B kutu)
 *  - Kutu içinde çapraz el yazısı "B" (sol üst) ve "M" (sağ alt)  → Norican
 *  - "Erkan" imzası                                                → Norican
 *  - "BARAN MAKİNE" stencil logotip                                 → Stardos Stencil Bold
 *    (Fontta Türkçe "İ" yok: "I" + fontun kendi "i" noktasıyla kurulur.)
 *
 * Renkler orijinal logodan ölçüldü: lacivert #000080, kırmızı #EF0D0E, beyaz.
 * Orijinallik için logo her zaman bu renklerle ve açık zeminde (ör. künye plakası) kullanılır.
 *
 * Çıktılar:
 *  - public/brand/logo-color.svg      ana logo (orijinal renkler, açık zemin)
 *  - public/brand/logo-mono-white.svg tek renk beyaz — yalnızca kazıma/metal baskı gibi teknik zorunluluklarda
 *  - public/brand/mark.svg            yalnızca amblem (BM kutusu)
 *  - public/brand/wordmark-navy.svg   yalnızca logotip
 *  - src/generated/brand.json         React bileşenleri için yol verileri
 * Kullanım: node scripts/build-logo.mjs
 */
import opentype from "opentype.js";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const fontDir = path.join(root, "assets/brand/fonts");
const load = (f) => {
  const b = readFileSync(path.join(fontDir, f));
  return opentype.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength));
};
const script = load("Norican-Regular.ttf");
const stencil = load("StardosStencil-Bold.ttf");

// Orijinal logodan ölçülen renkler (eski sitedeki header.jpg)
export const NAVY = "#000080";
export const RED = "#ef0d0e";

/* ------------------------------- yardımcılar ------------------------------- */
const r2 = (n) => Math.round(n * 100) / 100;
function transform(p, k, dx, dy) {
  const out = new opentype.Path();
  for (const c of p.commands) {
    const t = { type: c.type };
    for (const key of ["x", "x1", "x2"]) if (key in c) t[key] = c[key] * k + dx;
    for (const key of ["y", "y1", "y2"]) if (key in c) t[key] = c[key] * k + dy;
    out.commands.push(t);
  }
  return out;
}
const bbox = (p) => p.getBoundingBox();
const d = (p) => p.toPathData(2);
function contours(p) {
  const list = [];
  let cur = [];
  for (const c of p.commands) {
    if (c.type === "M" && cur.length) {
      list.push(cur);
      cur = [];
    }
    cur.push(c);
  }
  if (cur.length) list.push(cur);
  return list;
}

/** Stencil logotip: kerning + Türkçe İ */
function stencilText(text, size, letterSpacing = 0) {
  const scale = size / stencil.unitsPerEm;
  const out = new opentype.Path();
  let x = 0;
  let prev = null;
  const capH = -bbox(stencil.charToGlyph("H").getPath(0, 0, size)).y1;
  for (const ch of text) {
    const base = ch === "İ" ? "I" : ch;
    const g = stencil.charToGlyph(base);
    if (prev) x += stencil.getKerningValue(prev, g) * scale;
    out.extend(g.getPath(x, 0, size));
    if (ch === "İ") {
      // "i" glifinin en üstteki konturu = nokta
      const ip = stencil.charToGlyph("i").getPath(0, 0, size);
      const dot = contours(ip).sort((a, b) => Math.min(...a.filter((c) => "y" in c).map((c) => c.y)) - Math.min(...b.filter((c) => "y" in c).map((c) => c.y)))[0];
      const dp = new opentype.Path();
      dp.commands = dot;
      const db = bbox(dp);
      const Ib = bbox(g.getPath(x, 0, size));
      const gap = capH * 0.11;
      const dx = (Ib.x1 + Ib.x2) / 2 - (db.x1 + db.x2) / 2;
      const dy = -capH - gap - db.y2;
      out.extend(transform(dp, 1, dx, dy));
    }
    x += g.advanceWidth * scale + letterSpacing;
    prev = g;
  }
  return { path: out, width: x - letterSpacing, capH };
}

/** Bir glifi verilen yüksekliğe ölçekleyip sınır kutusunu hedefe yerleştirir */
function fitGlyph(font, ch, height, anchor) {
  const p0 = font.charToGlyph(ch).getPath(0, 0, 100);
  const b0 = bbox(p0);
  const k = height / (b0.y2 - b0.y1);
  const w = (b0.x2 - b0.x1) * k;
  let x1;
  let y1;
  if (anchor.left !== undefined) x1 = anchor.left;
  else x1 = anchor.right - w;
  if (anchor.top !== undefined) y1 = anchor.top;
  else y1 = anchor.bottom - height;
  return transform(p0, k, x1 - b0.x1 * k, y1 - b0.y1 * k);
}

/* --------------------------------- amblem --------------------------------- */
const S = 100; // kutu yüzü
const D = 9; // derinlik
const F = 4; // çerçeve kalınlığı
const B = fitGlyph(script, "B", 0.43 * S, { left: 0.11 * S, top: 0.1 * S });
const M = fitGlyph(script, "M", 0.43 * S, { right: 0.9 * S, bottom: 0.89 * S });
const depth = `M${S} 0L${S + D} ${D}L${S + D} ${S + D}L${D} ${S + D}L0 ${S}L${S} ${S}Z`;
const badge = {
  size: S + D,
  face: S,
  frame: F,
  depth,
  B: d(B),
  M: d(M),
};

/* -------------------------------- logotip -------------------------------- */
const capTarget = 0.5 * S;
const probe = stencilText("BARAN MAKİNE", 100);
const wordSize = (capTarget / probe.capH) * 100;
const word = stencilText("BARAN MAKİNE", wordSize, wordSize * 0.012);
const wb = bbox(word.path);
// Bağımsız logotip: üst-sol (0,0)
const wordAlone = transform(word.path, 1, -wb.x1, -wb.y1);
const wordAloneBox = { w: r2(wb.x2 - wb.x1), h: r2(wb.y2 - wb.y1) };

/* ------------------------------ yatay yerleşim ------------------------------ */
const gap = 0.17 * S;
const wordX = S + D + gap;
const baseline = S + D; // amblemin alt çizgisiyle hizalı
const wordPlaced = transform(word.path, 1, wordX - wb.x1, baseline);
const wpb = bbox(wordPlaced);
const erkan0 = script.getPath("Erkan", 0, 0, 100);
const eb0 = bbox(erkan0);
const eH = 0.34 * S; // imza yüksekliği (inen uzantılar dahil)
const ek = eH / (eb0.y2 - eb0.y1);
const erkan = transform(erkan0, ek, wordX + 0.015 * S - eb0.x1 * ek, wpb.y1 - 0.075 * S - eb0.y2 * ek);
const erb = bbox(erkan);
const lockTop = Math.min(0, erb.y1, wpb.y1);
const lockup = {
  x: 0,
  y: r2(lockTop),
  w: r2(Math.max(wpb.x2, S + D) + 1),
  h: r2(Math.max(baseline, wpb.y2, S + D) - lockTop + 1),
  erkan: d(erkan),
  word: d(wordPlaced),
};

const brand = { colors: { navy: NAVY, red: RED }, badge, word: { ...wordAloneBox, d: d(wordAlone) }, lockup };

/* --------------------------------- SVG'ler --------------------------------- */
function badgeSvg({ depthFill, boxFill, frame, letters }) {
  return `<path d="${depth}" fill="${depthFill}"/><rect x="${F / 2}" y="${F / 2}" width="${S - F}" height="${S - F}" fill="${boxFill}" stroke="${frame}" stroke-width="${F}"/><path d="${badge.B}" fill="${letters}"/><path d="${badge.M}" fill="${letters}"/>`;
}
const variants = {
  color: { depthFill: NAVY, boxFill: "#ffffff", frame: RED, letters: NAVY, text: NAVY },
  "mono-white": { depthFill: "rgba(255,255,255,0.35)", boxFill: "none", frame: "#ffffff", letters: "#ffffff", text: "#ffffff" },
};
const outDir = path.join(root, "public/brand");
mkdirSync(outDir, { recursive: true });
writeFileSync(path.join(outDir, "monogram.svg"), readFileSync(path.join(root, "assets/brand/monogram.svg")));
const title = "<title>Baran Makine</title>";
for (const [name, v] of Object.entries(variants)) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${lockup.x} ${lockup.y} ${lockup.w} ${lockup.h}" role="img">${title}${badgeSvg(v)}<path d="${lockup.erkan}" fill="${v.text}"/><path d="${lockup.word}" fill="${v.text}"/></svg>`;
  writeFileSync(path.join(outDir, `logo-${name}.svg`), svg);
}
writeFileSync(
  path.join(outDir, "mark.svg"),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${badge.size} ${badge.size}" role="img">${title}${badgeSvg(variants.color)}</svg>`,
);
for (const [name, fill] of [["navy", NAVY]]) {
  writeFileSync(
    path.join(outDir, `wordmark-${name}.svg`),
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${wordAloneBox.w} ${wordAloneBox.h}" role="img">${title}<path d="${brand.word.d}" fill="${fill}"/></svg>`,
  );
}
mkdirSync(path.join(root, "src/generated"), { recursive: true });
writeFileSync(path.join(root, "src/generated/brand.json"), JSON.stringify(brand));
console.log(`logo: lockup ${lockup.w}×${lockup.h}, amblem ${badge.size}, logotip ${wordAloneBox.w}×${wordAloneBox.h} → public/brand, src/generated/brand.json`);
