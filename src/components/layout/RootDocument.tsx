import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "@/lib/fonts";
import { site, whatsappLink } from "@/content/site";
import { htmlLang, type Locale } from "@/i18n/config";
import { getDict } from "@/i18n/dict";
import { href, productHref } from "@/i18n/routes";
import { allPathPairs } from "@/lib/seo";
import { families, familyHero, productsInFamily, products } from "@/content/products";
import { imageUrl } from "@/components/ui/Picture";
import { RevealObserver } from "@/components/ui/RevealObserver";
import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";
import { SmoothScroll } from "./SmoothScroll";
import { FloatingWhatsApp } from "./FloatingWhatsApp";

export function rootMetadata(locale: Locale): Metadata {
  const d = getDict(locale);
  return {
    metadataBase: new URL(site.url),
    title: { default: d.meta.siteTitle, template: `%s — ${site.name}` },
    description: d.meta.siteDescription,
    applicationName: site.name,
    authors: [{ name: site.name }],
    creator: site.name,
    formatDetection: { telephone: false, email: false, address: false },
    icons: {
      icon: [
        { url: "/icon.svg", type: "image/svg+xml" },
        { url: "/icon-192.png", type: "image/png", sizes: "192x192" },
      ],
      apple: [{ url: "/apple-icon.png", sizes: "180x180" }],
    },
    manifest: "/manifest.webmanifest",
    robots: site.preview ? { index: false, follow: false, nocache: true } : { index: true, follow: true },
  };
}

export const rootViewport: Viewport = {
  themeColor: "#0e0e0e",
  colorScheme: "dark light",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export function RootDocument({ locale, children }: { locale: Locale; children: ReactNode }) {
  const d = getDict(locale);
  const wa = whatsappLink(locale === "tr" ? "Merhaba, bilgi almak istiyorum." : "Hello, I'd like some information.");
  return (
    <html lang={htmlLang[locale]}>
      <body>
        <a
          href="#main"
          className="sr-only z-[100] rounded-full bg-white px-4 py-2 text-sm font-semibold text-graphite focus:not-sr-only focus:fixed focus:top-4 focus:left-4"
        >
          {d.a11y.skip}
        </a>
        <SmoothScroll />
        <SiteHeader
          locale={locale}
          labels={{
            products: d.nav.products,
            about: d.nav.about,
            contact: d.nav.contact,
            quote: d.nav.quote,
            menuOpen: d.a11y.menuOpen,
            menuClose: d.a11y.menuClose,
            home: d.a11y.home,
            language: d.a11y.language,
            call: d.common.call,
            whatsapp: d.common.whatsapp,
            email: d.common.email,
            allProducts: d.nav.allProducts,
            custom: d.nav.custom,
            explore: d.common.explore,
            navLabel: locale === "tr" ? "Ana menü" : "Main menu",
          }}
          links={{
            home: href(locale, "home"),
            products: href(locale, "products"),
            about: href(locale, "about"),
            contact: href(locale, "contact"),
            custom: href(locale, "home", "ozel-imalat"),
          }}
          families={families.map((f) => ({
            id: f.id,
            name: f.short[locale],
            count: d.common.models(productsInFamily(f.id).length),
            href: `${href(locale, "products")}#${f.id}`,
            image: imageUrl(familyHero[f.id], 400),
          }))}
          pathPairs={allPathPairs()}
          productPaths={Object.fromEntries(products.map(p => [productHref(locale, p.id), p.id]))}
          contact={{
            phoneHref: `tel:${site.phone.e164}`,
            phoneDisplay: site.phone.display,
            whatsappHref: wa,
            emailHref: `mailto:${site.email}`,
            email: site.email,
          }}
        />
        <main id="main">{children}</main>
        <SiteFooter locale={locale} />
        {wa && <FloatingWhatsApp href={wa} label="WhatsApp" />}
        <RevealObserver />
      </body>
    </html>
  );
}
