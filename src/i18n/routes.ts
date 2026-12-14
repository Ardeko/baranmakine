import type { Locale } from "./config";
import { products } from "@/content/products";

/**
 * Sayfa anahtarlarından yerelleştirilmiş URL'ler üretir.
 * TR kökte (/), EN /en altında yayınlanır. Tüm yollar sonda "/" ile biter (trailingSlash).
 */
export type RouteKey = "home" | "products" | "about" | "contact" | "privacy";

const paths: Record<RouteKey, Record<Locale, string>> = {
  home: { tr: "/", en: "/en/" },
  products: { tr: "/urunler/", en: "/en/products/" },
  about: { tr: "/hakkimizda/", en: "/en/about/" },
  contact: { tr: "/iletisim/", en: "/en/contact/" },
  privacy: { tr: "/kvkk/", en: "/en/privacy/" },
};

export function href(locale: Locale, key: RouteKey, hash?: string) {
  return paths[key][locale] + (hash ? `#${hash}` : "");
}

export function productHref(locale: Locale, productId: string) {
  const p = products.find((x) => x.id === productId);
  if (!p) return href(locale, "products");
  return `${paths.products[locale]}${p.slug[locale]}/`;
}

/** Dil değiştiricide: aynı sayfanın diğer dildeki karşılığı */
export type AltPaths = Record<Locale, string>;
export function routeAlternates(key: RouteKey): AltPaths {
  return { tr: paths[key].tr, en: paths[key].en };
}
export function productAlternates(productId: string): AltPaths {
  return { tr: productHref("tr", productId), en: productHref("en", productId) };
}
