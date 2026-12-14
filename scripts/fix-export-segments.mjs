/**
 * Next.js 16 statik export, Windows'ta segment ön-getirme dosyalarını
 * "__next.<segment>\<alt>.txt" ters eğik çizgisi yüzünden alt klasöre yazıyor;
 * istemci ise "__next.<segment>.<alt>.txt" (noktalı) adını istiyor. (Linux/macOS'ta sorun yok.)
 * Bu betik out/ altındaki "__next.*" klasörlerini noktalı dosya adlarına düzleştirir.
 */
import { readdir, rename, rm, stat, mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const out = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "out");
let moved = 0;

async function filesIn(dir) {
  const list = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) list.push(...(await filesIn(full)));
    else list.push(full);
  }
  return list;
}

async function walk(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (!e.isDirectory()) continue;
    if (e.name.startsWith("__next.")) {
      for (const f of await filesIn(full)) {
        const rel = path.relative(full, f).split(path.sep).join(".");
        const dest = path.join(dir, `${e.name}.${rel}`);
        await mkdir(path.dirname(dest), { recursive: true });
        await rename(f, dest);
        moved++;
      }
      await rm(full, { recursive: true, force: true });
    } else if (e.name !== "_next" && e.name !== "img" && e.name !== "og") {
      await walk(full);
    }
  }
}

try {
  await stat(out);
  await walk(out);
  console.log(`fix-export-segments: ${moved} segment dosyası düzleştirildi`);
} catch (err) {
  console.error("fix-export-segments:", err.message);
  process.exit(1);
}
