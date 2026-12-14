/**
 * Önizleme derlemesi (NEXT_PUBLIC_SITE_PREVIEW=1, ör. Cloudflare Pages) için out/ klasörünü hazırlar:
 *  - Tüm yanıtlara "X-Robots-Tag: noindex" ekleyen _headers dosyasını yazar.
 *  - PHP form işleyicisini ve Apache .htaccess dosyasını kaldırır; statik sunucuda
 *    çalışmazlar ve kaynak kodları düz metin olarak indirilebilir hâle gelirdi.
 *    Form bu durumda e-posta ve WhatsApp seçeneklerini gösterir.
 * Canlı derlemede hiçbir şey yapmaz.
 */
import { rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

if (process.env.NEXT_PUBLIC_SITE_PREVIEW !== "1") process.exit(0);

const out = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "out");
await writeFile(path.join(out, "_headers"), "/*\n  X-Robots-Tag: noindex, nofollow\n");
await rm(path.join(out, "api"), { recursive: true, force: true });
await rm(path.join(out, ".htaccess"), { force: true });
console.log("preview-output: noindex başlığı eklendi, api/ ve .htaccess kaldırıldı");
