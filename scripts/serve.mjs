/**
 * Derlenmiş statik siteyi (out/) yerelde, gerçek sunucu davranışıyla önizler.
 *  - /yol/ → /yol/index.html, bulunamayan sayfa → 404.html (404 durum koduyla)
 *  - --mock-form : POST /api/contact.php isteğine {"ok":true} döner (PHP olmadan formu denemek için)
 * Kullanım: npm run preview   |   node scripts/serve.mjs --port=4000 --mock-form
 */
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { brotliCompressSync, gzipSync, constants as z } from "node:zlib";

// Üretimdeki Apache mod_deflate davranışını taklit et: metin tabanlı dosyaları sıkıştır
const compressible = /\.(html|js|css|json|txt|xml|svg|webmanifest)$/;
const cache = new Map();
function compress(file, buf, accept) {
  if (!compressible.test(file)) return null;
  const enc = /\bbr\b/.test(accept) ? "br" : /\bgzip\b/.test(accept) ? "gzip" : null;
  if (!enc) return null;
  const key = `${enc}:${file}`;
  if (!cache.has(key)) {
    cache.set(key, enc === "br" ? brotliCompressSync(buf, { params: { [z.BROTLI_PARAM_QUALITY]: 9 } }) : gzipSync(buf, { level: 9 }));
  }
  return { enc, body: cache.get(key) };
}

const args = Object.fromEntries(process.argv.slice(2).map((a) => a.replace(/^--/, "").split("=")).map(([k, v]) => [k, v ?? true]));
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "out");
const port = Number(args.port ?? 4000);
const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".webmanifest": "application/manifest+json",
};

async function tryFile(p) {
  try {
    const s = await stat(p);
    return s.isFile() ? p : null;
  } catch {
    return null;
  }
}

createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", "http://localhost");
  let pathname;
  try {
    pathname = decodeURIComponent(url.pathname);
  } catch {
    return res.writeHead(400).end();
  }
  if (pathname.includes("\0") || pathname.includes("\\") || pathname.split("/").some(s => s.startsWith("."))) {
    return res.writeHead(400).end();
  }

  if (pathname === "/api/contact.php" && req.method === "POST") {
    res.writeHead(args["mock-form"] ? 200 : 501, { "content-type": "application/json" });
    res.end(JSON.stringify(args["mock-form"] ? { ok: true } : { ok: false, error: "php-not-available-locally" }));
    return;
  }

  if (/\.php$/i.test(pathname)) return res.writeHead(405).end();
  const target = path.join(root, pathname);
  if (target !== root && !target.startsWith(root + path.sep)) {
    res.writeHead(403).end();
    return;
  }
  // Sonda eğik çizgi yoksa ve dizinse yönlendir (Apache DirectorySlash davranışı)
  if (!pathname.endsWith("/") && !path.extname(pathname) && (await tryFile(path.join(target, "index.html")))) {
    res.writeHead(301, { location: `${pathname}/${url.search}` }).end();
    return;
  }
  const file = (await tryFile(target)) ?? (await tryFile(path.join(target, "index.html")));
  const accept = String(req.headers["accept-encoding"] ?? "");
  const send = async (status, f) => {
    const buf = await readFile(f);
    const c = compress(f, buf, accept);
    const headers = { "content-type": types[path.extname(f)] ?? "application/octet-stream", vary: "Accept-Encoding" };
    if (c) headers["content-encoding"] = c.enc;
    res.writeHead(status, headers);
    res.end(c ? c.body : buf);
  };
  if (file) return send(200, file);
  return send(404, path.join(root, "404.html"));
}).listen(port, "127.0.0.1", () => console.log(`Önizleme: http://localhost:${port}  (kök: out/)`));
