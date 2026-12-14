import Link from "next/link";
import { ContactCTA } from "@/components/home/Sections";
import { Gallery } from "@/components/products/Gallery";
import { QuoteBar } from "@/components/products/QuoteBar";
import { Button, ChevronLink } from "@/components/ui/Button";
import { Check, ChevronRight, WhatsApp, Wrench, Mail } from "@/components/ui/Icons";
import { Picture, aspectOf } from "@/components/ui/Picture";
import { Reveal, WordReveal } from "@/components/ui/reveal";
import { SpotlightCard } from "@/components/ui/SpotlightCard";
import { JsonLd } from "@/components/seo/JsonLd";
import { familyById, fullName, products, productsInFamily, type Product } from "@/content/products";
import { site, whatsappLink } from "@/content/site";
import type { Locale } from "@/i18n/config";
import { getDict } from "@/i18n/dict";
import { href, productHref } from "@/i18n/routes";
import { breadcrumbLd, productLd } from "@/lib/seo";
import { cn } from "@/lib/cn";

function MiniCard({ p, locale, explore }: { p: Product; locale: Locale; explore: string }) {
  const key = `products/${p.id}/hero`;
  return (
    <SpotlightCard className="flex h-full w-full rounded-[16px]" tone="light">
      <Link
        href={productHref(locale, p.id)}
        className="group flex w-full flex-col rounded-[16px] bg-paper p-6 transition-shadow duration-500 hover:shadow-[0_40px_80px_-40px_rgba(0,0,0,0.25)]"
      >
        <div className="relative aspect-[4/3]">
          <div className="floor-shadow" />
          <Picture
            k={key}
            alt={fullName(p, locale)}
            sizes="(min-width:1024px) 360px, 90vw"
            className="absolute inset-0 z-10 flex items-center justify-center p-[6%]"
            imgClassName="h-auto max-h-full w-auto max-w-full object-contain transition-transform duration-[900ms] ease-[var(--ease-out-expo)] group-hover:scale-[1.05]"
          />
        </div>
        <h3 className="mt-5 font-display text-[1.25rem] leading-tight font-semibold tracking-[-0.02em] text-graphite">{p.name[locale]}</h3>
        {p.variant && <p className="mt-0.5 text-[14px] text-steel">{p.variant[locale]}</p>}
        <span className="mt-auto inline-flex items-center gap-0.5 pt-5 text-[15px] font-medium text-gold-deep group-hover:text-graphite">
          {explore}
          <ChevronRight className="transition-transform duration-300 group-hover:translate-x-0.5" />
        </span>
      </Link>
    </SpotlightCard>
  );
}

export function ProductPage({ locale, product: p }: { locale: Locale; product: Product }) {
  const d = getDict(locale);
  const fam = familyById(p.family);
  const title = fullName(p, locale);
  const heroKey = `products/${p.id}/hero`;
  const portrait = aspectOf(heroKey) < 0.95;
  const quoteHref =
    whatsappLink(d.product.quoteMessage(title)) ??
    `mailto:${site.email}?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(d.product.quoteMessage(title))}`;
  const siblings = productsInFamily(p.family).filter((x) => x.id !== p.id);
  const related = (siblings.length >= 2 ? siblings : [...siblings, ...products.filter((x) => x.family !== p.family)]).slice(0, 3);
  const gallery = Array.from({ length: p.galleryCount }, (_, i) => `products/${p.id}/g${String(i + 1).padStart(2, "0")}`);

  return (
    <>
      <JsonLd data={productLd(p, locale)} />
      <JsonLd
        data={breadcrumbLd([
          { name: d.a11y.home, path: href(locale, "home") },
          { name: d.nav.products, path: href(locale, "products") },
          { name: title, path: productHref(locale, p.id) },
        ])}
      />

      {/* ------------------------------- Hero ------------------------------- */}
      <section data-nav="light" data-nav-label={title} className="relative overflow-hidden bg-[linear-gradient(180deg,#f6f5f2_0%,#ffffff_100%)] pt-32 pb-20 text-graphite sm:pt-40 sm:pb-28">
        <div className="container-x">
          <nav aria-label="Breadcrumb" className="text-[13px] text-steel">
            <ol className="flex flex-wrap items-center gap-1.5">
              <li>
                <Link href={href(locale, "products")} className="hover:text-graphite">
                  {d.product.breadcrumb}
                </Link>
              </li>
              <li aria-hidden>
                <ChevronRight className="text-[11px]" />
              </li>
              <li>
                <Link href={`${href(locale, "products")}#${p.family}`} className="hover:text-graphite">
                  {fam.short[locale]}
                </Link>
              </li>
            </ol>
          </nav>

          <div className="mt-8 grid items-center gap-12 lg:mt-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:gap-16">
            <div className="order-2 lg:order-1">
              <Reveal onLoad as="p" y={10} blur={4} className="eyebrow text-gold-deep">
                {fam.name[locale]}
              </Reveal>
              <WordReveal
                as="h1"
                trigger="mount"
                delay={0.1}
                text={p.name[locale]}
                className="mt-4 font-display text-[clamp(2.4rem,1.5rem+3.2vw,4.5rem)] leading-[1.02] font-semibold tracking-hero"
              />
              {p.variant && (
                <Reveal onLoad as="p" delay={0.35} y={10} className="mt-2 font-serif text-[clamp(1.5rem,1.15rem+1.1vw,2.25rem)] leading-tight text-gold-deep italic">
                  {p.variant[locale]}
                </Reveal>
              )}
              <Reveal onLoad as="p" delay={0.45} className="mt-6 max-w-[30rem] text-[length:var(--text-lede)] leading-[1.45] text-steel">
                {p.tagline[locale]}
              </Reveal>
              <Reveal onLoad delay={0.55} className="mt-8 flex flex-wrap gap-3 max-sm:[&>a]:px-4 max-sm:[&>a]:text-sm">
                <Button href={quoteHref} variant="dark" size="lg" icon={site.whatsapp ? <WhatsApp /> : <Mail />}>
                  {d.common.requestQuote}
                </Button>
                <Button href={href(locale, "contact") + (locale === "tr" ? "?urun=" : "?product=") + p.id + "#teklif"} variant="outline-light" size="lg" icon={<Mail />}>
                  {locale === "tr" ? "Teklif formu" : "Contact form"}
                </Button>
              </Reveal>
              <Reveal onLoad delay={0.65} as="ul" className="mt-10 flex flex-wrap gap-2">
                {p.highlights[locale].map((h) => (
                  <li key={h} className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-[13.5px] font-medium text-graphite shadow-[0_1px_0_rgba(0,0,0,0.04)] ring-1 ring-black/[0.06]">
                    <Check className="text-gold-deep" />
                    {h}
                  </li>
                ))}
              </Reveal>
            </div>

            <div className="relative order-1 lg:order-2">
              <div aria-hidden className="absolute inset-[6%] rounded-full bg-[radial-gradient(closest-side,rgba(212,174,106,0.20),transparent)] blur-2xl" />
              <Reveal onLoad y={40} blur={16} duration={1.4} className={cn("relative mx-auto", portrait ? "aspect-[4/5] max-w-[520px]" : "aspect-[4/3]")}>
                <div className="floor-shadow" />
                <Picture
                  k={heroKey}
                  alt={title}
                  priority
                  sizes="(min-width:1024px) 680px, 92vw"
                  className="absolute inset-0 z-10 flex items-center justify-center"
                  imgClassName="h-auto max-h-full w-auto max-w-full object-contain drop-shadow-[0_40px_50px_rgba(0,0,0,0.18)]"
                />
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------------------- Genel bakış --------------------------- */}
      <section data-nav="light" data-nav-label={d.product.overview} className="bg-white pt-8 pb-24 text-graphite sm:pb-32">
        <div className="container-x grid gap-8 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] lg:gap-16">
          <Reveal as="h2" className="eyebrow pt-2 text-gold-deep">
            {d.product.overview}
          </Reveal>
          <Reveal as="p" delay={0.05} className="font-display text-[clamp(1.4rem,1.05rem+1.4vw,2.35rem)] leading-[1.3] font-medium tracking-[-0.02em] text-graphite">
            {p.summary[locale]}
          </Reveal>
        </div>
      </section>

      {/* ----------------------------- Özellikler ---------------------------- */}
      <section data-nav="light" data-nav-label={d.product.features} className="bg-white pb-24 text-graphite sm:pb-32" aria-labelledby="features-title">
        <div className="container-x">
          <Reveal as="h2" className="font-display text-[length:var(--text-headline)] leading-[1.06] font-semibold tracking-display">
            <span id="features-title">{d.product.features}</span>
          </Reveal>
          <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {p.features[locale].map((f, i) => (
              <Reveal as="li" key={f.title} delay={(i % 3) * 0.07} className="flex flex-col rounded-[16px] bg-paper p-7 sm:p-8">
                <span className="font-serif text-[2.25rem] leading-none text-gold-deep italic">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-8 font-display text-[1.3rem] leading-snug font-semibold tracking-[-0.02em]">{f.title}</h3>
                <p className="mt-2.5 text-[15.5px] leading-relaxed text-steel">{f.text}</p>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* -------------------------- Teknik özellikler ------------------------ */}
      <section data-nav="dark" data-nav-label={d.product.specs} className="relative overflow-hidden bg-ink py-24 text-white sm:py-32" aria-labelledby="specs-title">
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(50%_60%_at_0%_0%,rgba(212,174,106,0.10),transparent_70%)]" />
        <div className="relative container-x grid gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
          <div>
            <Reveal as="p" className="eyebrow text-gold">
              {d.product.specs}
            </Reveal>
            <Reveal as="h2" delay={0.05} className="mt-5 font-display text-[length:var(--text-headline)] leading-[1.06] font-semibold tracking-display">
              <span id="specs-title">{p.name[locale]}</span>
              {p.variant && <span className="block font-serif font-normal text-gold italic">{p.variant[locale]}</span>}
            </Reveal>
            {p.maintenance && (
              <Reveal delay={0.1} className="mt-10 rounded-[16px] bg-white/[0.04] p-6 ring-1 ring-white/[0.08] sm:p-7">
                <p className="flex items-center gap-2.5 text-[14px] font-semibold text-gold-light">
                  <Wrench className="text-[18px]" />
                  {d.product.maintenance}
                </p>
                <p className="mt-3 text-[15px] leading-relaxed text-white/60">{p.maintenance[locale]}</p>
              </Reveal>
            )}
          </div>
          <Reveal delay={0.1}>
            <dl className="divide-y divide-white/[0.09] border-y border-white/[0.09]">
              {p.specs.map((s) => (
                <div key={s.label.tr} className="grid grid-cols-1 gap-1 py-5 sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1.3fr)] sm:gap-8">
                  <dt className="text-[14.5px] text-white/65">{s.label[locale]}</dt>
                  <dd className="text-[16.5px] font-medium tracking-[-0.01em] text-white">{s.value[locale]}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </section>

      {/* ------------------------------- Galeri ------------------------------ */}
      <section data-nav="light" data-nav-label={d.product.gallery} className="bg-paper py-24 text-graphite sm:py-32" aria-labelledby="gallery-title">
        <div className="container-x">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <Reveal as="h2" className="font-display text-[length:var(--text-headline)] leading-[1.06] font-semibold tracking-display">
                <span id="gallery-title">{d.product.gallery}</span>
              </Reveal>
              <Reveal as="p" delay={0.05} className="mt-3 text-[16px] text-steel">
                {d.product.galleryNote}
              </Reveal>
            </div>
          </div>
          <Reveal delay={0.1} className="mt-10">
            <Gallery
              images={gallery}
              alt={title}
              labels={{ viewLarge: d.product.viewLarge, prev: d.product.prev, next: d.product.next, close: d.product.close }}
            />
          </Reveal>
          <p className="mt-8 max-w-2xl text-[12.5px] leading-relaxed text-steel">{d.product.renderNote}</p>
        </div>
      </section>

      {/* ------------------------------ İlgili ------------------------------- */}
      <section data-nav="light" data-nav-label={siblings.length >= 2 ? d.product.related : d.product.others} className="bg-white py-24 text-graphite sm:py-32">
        <div className="container-x">
          <div className="flex items-end justify-between gap-6">
            <Reveal as="h2" className="font-display text-[length:var(--text-headline)] leading-[1.06] font-semibold tracking-display">
              {siblings.length >= 2 ? d.product.related : d.product.others}
            </Reveal>
            <Reveal className="hidden text-[16px] sm:block">
              <ChevronLink href={href(locale, "products")} tone="gold-light">
                {d.nav.allProducts}
              </ChevronLink>
            </Reveal>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((x, i) => (
              <Reveal key={x.id} delay={i * 0.07} className="flex">
                <MiniCard p={x} locale={locale} explore={d.common.explore} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <ContactCTA locale={locale} eyebrow={fam.name[locale]} title={d.product.ctaTitle} text={d.product.ctaText} />

      <QuoteBar
        name={p.name[locale]}
        variant={p.variant?.[locale]}
        quoteHref={quoteHref}
        phoneHref={`tel:${site.phone.e164}`}
        labels={{ quote: d.common.requestQuote, call: d.common.call }}
      />
    </>
  );
}
