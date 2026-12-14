import { ProductGrid, type GridItem } from "@/components/products/ProductGrid";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/reveal";
import { ArrowUpRight } from "@/components/ui/Icons";
import { JsonLd } from "@/components/seo/JsonLd";
import { aspectOf } from "@/components/ui/Picture";
import { families, familyById, fullName, products, productsInFamily } from "@/content/products";
import type { Locale } from "@/i18n/config";
import { getDict } from "@/i18n/dict";
import { href, productHref } from "@/i18n/routes";
import { breadcrumbLd, absolute } from "@/lib/seo";

export function ProductsPage({ locale }: { locale: Locale }) {
  const d = getDict(locale);
  const order = families.flatMap((f) => productsInFamily(f.id));
  const items: GridItem[] = order.map((p) => ({
    id: p.id,
    family: p.family,
    familyName: familyById(p.family).short[locale],
    name: p.name[locale],
    variant: p.variant?.[locale],
    tagline: p.tagline[locale],
    highlights: p.highlights[locale],
    href: productHref(locale, p.id),
    imageKey: `products/${p.id}/hero`,
    specs: Object.fromEntries(p.specs.map(s => [s.label[locale], s.value[locale]])),
    portrait: aspectOf(`products/${p.id}/hero`) < 0.95,
  }));

  const itemList = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: products.map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: fullName(p, locale),
      url: absolute(productHref(locale, p.id)),
    })),
  };

  return (
    <>
      <JsonLd data={itemList} />
      <JsonLd
        data={breadcrumbLd([
          { name: d.a11y.home, path: href(locale, "home") },
          { name: d.nav.products, path: href(locale, "products") },
        ])}
      />
      <section data-nav="light" data-nav-label={d.products.eyebrow} className="bg-paper pt-36 pb-24 text-graphite sm:pt-36 sm:pb-28">
        <div className="container-x">
          <SectionHeader as="h1" tone="light" title={d.products.title} lede={d.products.lede} />
          <div className="mt-10">
            <ProductGrid
              items={items}
              families={families.map((f) => ({ id: f.id, label: f.short[locale], count: productsInFamily(f.id).length }))}
              labels={{
                all: d.products.all,
                explore: d.common.explore,
                filter: d.nav.products,
                close: d.product.close,
                model: locale === "tr" ? "Makine" : "Machine",
                compare: locale === "tr" ? "Modelleri karşılaştır" : "Compare models",
                missing: locale === "tr" ? "Çizgi, bu model için bilgi verilmediğini gösterir." : "A dash means the specification is unavailable for that model.",
              }}
            />
          </div>
        </div>
      </section>

      <section data-nav="dark" data-nav-label={d.nav.custom} className="relative overflow-hidden bg-ink py-24 text-white sm:py-32">
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(60%_60%_at_80%_50%,rgba(212,174,106,0.14),transparent_70%)]" />
        <div className="relative container-x flex flex-col items-start gap-10 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <Reveal as="p" className="eyebrow text-gold">
              {d.nav.custom}
            </Reveal>
            <Reveal as="h2" delay={0.05} className="mt-5 font-display text-[length:var(--text-headline)] leading-[1.05] font-semibold tracking-display">
              {d.products.customTitle}
            </Reveal>
            <Reveal as="p" delay={0.1} className="mt-5 text-[length:var(--text-lede)] leading-[1.45] text-white/60">
              {d.products.customText}
            </Reveal>
          </div>
          <Reveal delay={0.15}>
            <Button href={href(locale, "contact")} variant="gold" size="lg" iconEnd={<ArrowUpRight />}>
              {d.custom.cta}
            </Button>
          </Reveal>
        </div>
      </section>
    </>
  );
}
