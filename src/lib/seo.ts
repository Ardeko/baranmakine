import type { Metadata } from "next";
import { site, mapsLink } from "@/content/site";
import { products, fullName, type Product } from "@/content/products";
import { ogLocale, type Locale } from "@/i18n/config";
import { getDict } from "@/i18n/dict";
import { href, productHref, type AltPaths } from "@/i18n/routes";
import { imageUrl } from "@/components/ui/Picture";

export const absolute = (path: string) => new URL(path, site.url).toString();

export function pageMetadata({
  locale,
  title,
  description,
  alternates,
  image,
  absoluteTitle,
}: {
  locale: Locale;
  title?: string;
  description?: string;
  alternates: AltPaths;
  image?: string;
  absoluteTitle?: boolean;
}): Metadata {
  const d = getDict(locale);
  const desc = description ?? d.meta.siteDescription;
  const url = alternates[locale];
  const ogImage = image ?? `/og/og-${locale}.jpg`;
  return {
    title: title ? (absoluteTitle ? { absolute: title } : title) : { absolute: d.meta.siteTitle },
    description: desc,
    alternates: {
      canonical: url,
      languages: { "tr-TR": alternates.tr, en: alternates.en, "x-default": alternates.tr },
    },
    openGraph: {
      type: "website",
      url,
      siteName: site.name,
      locale: ogLocale[locale],
      alternateLocale: [ogLocale[locale === "tr" ? "en" : "tr"]],
      title: title ?? d.meta.siteTitle,
      description: desc,
      images: [{ url: ogImage, width: 1200, height: 630, alt: title ?? site.name }],
    },
    twitter: { card: "summary_large_image", title: title ?? d.meta.siteTitle, description: desc, images: [ogImage] },
  };
}

/** Dil değiştirici için tüm sayfa çiftleri [tr, en] */
export function allPathPairs(): [string, string][] {
  const keys = ["home", "products", "about", "contact", "privacy"] as const;
  return [
    ...keys.map((k) => [href("tr", k), href("en", k)] as [string, string]),
    ...products.map((p) => [productHref("tr", p.id), productHref("en", p.id)] as [string, string]),
  ];
}

/* ------------------------------- JSON-LD -------------------------------- */

export function organizationLd(locale: Locale) {
  const d = getDict(locale);
  return {
    "@context": "https://schema.org",
    "@type": ["Organization", "LocalBusiness"],
    "@id": `${site.url}/#org`,
    name: site.name,
    alternateName: [site.formerName, "Kuyumcu El Aletleri"],
    url: site.url,
    logo: absolute("/icon-512.png"),
    image: absolute(`/og/og-${locale}.jpg`),
    description: d.meta.siteDescription,
    foundingDate: String(site.founded),
    email: site.email,
    telephone: site.phone.e164,
    address: {
      "@type": "PostalAddress",
      streetAddress: `${site.address.street} ${site.address.building}`,
      addressLocality: site.address.district,
      addressRegion: site.address.city,
      addressCountry: site.address.country,
    },
    hasMap: mapsLink,
    contactPoint: [
      { "@type": "ContactPoint", telephone: site.phone.e164, contactType: "sales", availableLanguage: ["Turkish"] },
      { "@type": "ContactPoint", telephone: site.mobile.e164, contactType: "customer service", availableLanguage: ["Turkish"] },
    ],
  };
}

export function productLd(p: Product, locale: Locale) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: fullName(p, locale),
    description: p.summary[locale],
    image: [absolute(imageUrl(`products/${p.id}/hero`, 1600))],
    brand: { "@type": "Brand", name: site.name },
    manufacturer: { "@id": `${site.url}/#org` },
    url: absolute(productHref(locale, p.id)),
    category: locale === "tr" ? "Kuyumcu makineleri" : "Jewelry machinery",
    additionalProperty: p.specs.map((s) => ({ "@type": "PropertyValue", name: s.label[locale], value: s.value[locale] })),
  };
}

export function breadcrumbLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: absolute(it.path) })),
  };
}
