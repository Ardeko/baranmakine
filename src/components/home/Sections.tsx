import Link from "next/link";
import { Picture } from "@/components/ui/Picture";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Marquee } from "@/components/ui/Marquee";
import { Button, ChevronLink } from "@/components/ui/Button";
import { CountUp, ExpandOnScroll, Parallax } from "@/components/ui/motion";
import { Reveal } from "@/components/ui/reveal";
import { ArrowUpRight, ArrowRight, Directions, Mail, Phone, WhatsApp } from "@/components/ui/Icons";
import { families, familyHero, productsInFamily } from "@/content/products";
import { fullAddress, mapsDirections, site, whatsappLink, yearsOfCraft } from "@/content/site";
import type { Locale } from "@/i18n/config";
import { fill, getDict } from "@/i18n/dict";
import { href } from "@/i18n/routes";
import { cn } from "@/lib/cn";

export function Lineup({ locale }: { locale: Locale }) {
  const d = getDict(locale);
  const base = href(locale, "products");
  return (
    <section id="makineler" data-nav="light" data-nav-label={d.lineup.title} className="bg-white py-14 text-graphite md:pt-16 md:pb-24">
      <div className="container-x">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-[clamp(1.8rem,3.2vw,3.5rem)] leading-[1.08] font-[550] tracking-[-.05em]">
            {d.lineup.title}
          </h2>
          <Link href={base} className="group flex shrink-0 items-center gap-2 border-b border-gold-deep/50 py-1.5 text-[13px] font-semibold hover:text-gold-deep sm:gap-4 sm:text-[15px]">
            <span className="hidden sm:inline">{d.nav.allProducts}</span>
            <span className="sm:hidden">{d.common.viewAll}</span>
            <ArrowRight className="text-xl transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
        <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
          {families.map((f, i) => (
            <Reveal as="li" key={f.id} delay={i * 0.06} blur={0} y={16}>
              <Link href={base + "#" + f.id} className="group flex h-full flex-col rounded-[14px] bg-paper p-4 transition-colors duration-500 hover:bg-[#efeadf] sm:p-5">
                <div className="relative aspect-[1.08]">
                  <div className="floor-shadow" />
                  <Picture k={familyHero[f.id]} alt="" sizes="(min-width: 1024px) 22vw, 45vw"
                    className="absolute inset-0 flex items-center justify-center py-3"
                    imgClassName="max-h-full w-auto object-contain transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:-translate-y-1 group-hover:scale-105" />
                </div>
                <div className="mt-5 flex flex-1 items-end justify-between gap-1">
                  <div>
                    <h3 className="text-[16px] leading-tight font-semibold tracking-[-.025em] sm:text-[clamp(18px,1.4vw,24px)]">{f.short[locale]}</h3>
                    <p className="mt-1.5 text-[13px] text-steel">{d.common.models(productsInFamily(f.id).length)}</p>
                  </div>
                  <ArrowUpRight className="mb-1 shrink-0 text-xl transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
              </Link>
            </Reveal>
          ))}
          <li className="lg:hidden">
            <Link href="#ozel-imalat" className="group relative flex h-full min-h-44 flex-col justify-end overflow-hidden rounded-[14px] bg-ink p-4 text-white">
              <Picture k="editorial/e3-kalip" alt="" sizes="45vw" fill imgClassName="object-cover object-right opacity-80" />
              <span className="absolute inset-0 bg-gradient-to-t from-ink via-ink/25 to-transparent" />
              <span className="relative flex items-center justify-between text-sm font-semibold [overflow-wrap:anywhere]">{d.hero.tooling}<ArrowUpRight className="shrink-0 text-xl" /></span>
            </Link>
          </li>
        </ul>
      </div>
    </section>
  );
}

export function Precision({ locale }: { locale: Locale }) {
  const d = getDict(locale);
  const years = yearsOfCraft();
  return (
    <section data-nav="dark" data-nav-label={d.precision.eyebrow} className="relative overflow-hidden bg-ink py-28 sm:py-40">
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(50%_40%_at_50%_0%,rgba(212,174,106,0.10),transparent_70%)]" />
      <div className="relative container-x">
        <SectionHeader eyebrow={d.precision.eyebrow} title={d.precision.title} />
        <dl className="mt-20 grid grid-cols-2 gap-y-14 lg:mt-24 lg:grid-cols-4">
          {d.precision.stats.map((s, i) => (
            <Reveal key={s.label} delay={i * 0.1} className={cn("px-4 text-center sm:px-6", i > 0 && "lg:border-l lg:border-white/[0.08]")}>
              <dt className="sr-only">{s.label}</dt>
              <dd>
                <p className="flex items-baseline justify-center gap-1.5 font-display leading-none font-semibold tracking-[-0.05em]">
                  <span className="text-gold text-[clamp(3.25rem,2rem+4.6vw,6.5rem)]">
                    <CountUp value={s.years ? years : s.value} decimals={s.decimals} locale={locale} />
                  </span>
                  <span className="text-[clamp(1.25rem,1rem+0.8vw,1.75rem)] tracking-[-0.02em] text-white/50">{s.unit}</span>
                </p>
                <p className="mx-auto mt-4 max-w-[14rem] text-[15px] leading-snug text-white/55">{s.label}</p>
              </dd>
            </Reveal>
          ))}
        </dl>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  Mühendislik — bento                                                         */
/* -------------------------------------------------------------------------- */
const detailImages = ["details/d1-hadde-yuvasi", "details/d2-kesim-bicaklari", "details/d3-hiz-ayari", "details/d4-tabla-cetvel"];

export function Engineering({ locale }: { locale: Locale }) {
  const d = getDict(locale);
  const t = d.engineering.tiles;
  const imageTile = (i: number, className: string, sizes: string) => (
    <Reveal delay={(i % 3) * 0.08} className={cn("group relative overflow-hidden rounded-[16px] bg-ink-3", className)}>
      <Picture
        k={detailImages[i]}
        alt={t[i].title}
        sizes={sizes}
        fill
        imgClassName="object-cover transition-transform duration-[1400ms] ease-[var(--ease-out-expo)] group-hover:scale-[1.05]"
      />
      <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-7 sm:p-8">
        <h3 className="font-display text-[clamp(1.35rem,1.1rem+0.8vw,1.875rem)] leading-tight font-semibold tracking-[-0.02em]">{t[i].title}</h3>
        <p className="mt-2 max-w-[28rem] text-[15px] leading-relaxed text-white/65">{t[i].text}</p>
      </div>
    </Reveal>
  );
  const textTile = (i: number, mark: string) => (
    <Reveal delay={(i % 3) * 0.08} className="relative flex min-h-[260px] flex-col justify-between overflow-hidden rounded-[16px] bg-[linear-gradient(160deg,#282826,#151514)] p-7 ring-1 ring-white/[0.06] sm:p-8">
      <div aria-hidden className="absolute -top-24 -right-24 size-64 rounded-full bg-[radial-gradient(circle,rgba(212,174,106,0.16),transparent_65%)]" />
      <p className="relative font-serif text-[64px] leading-none text-gold italic">{mark}</p>
      <div className="relative">
        <h3 className="font-display text-[clamp(1.35rem,1.1rem+0.8vw,1.875rem)] leading-tight font-semibold tracking-[-0.02em]">{t[i].title}</h3>
        <p className="mt-2 text-[15px] leading-relaxed text-white/60">{t[i].text}</p>
      </div>
    </Reveal>
  );

  return (
    <section data-nav="dark" data-nav-label={d.engineering.eyebrow} className="bg-ink pb-28 text-white sm:pb-40">
      <div className="container-x">
        <SectionHeader eyebrow={d.engineering.eyebrow} title={d.engineering.title} lede={d.engineering.lede} />
        <div className="mt-16 grid auto-rows-[minmax(300px,auto)] gap-4 sm:grid-cols-2 lg:mt-20 lg:grid-cols-3 lg:gap-5">
          {imageTile(0, "sm:col-span-2 lg:row-span-2 min-h-[420px] lg:min-h-[640px]", "(min-width:1024px) 820px, 100vw")}
          {imageTile(1, "min-h-[320px]", "(min-width:1024px) 400px, 50vw")}
          {imageTile(2, "min-h-[320px]", "(min-width:1024px) 400px, 50vw")}
          {imageTile(3, "min-h-[320px]", "(min-width:1024px) 400px, 50vw")}
          {textTile(4, "Cu·Sn")}
          {textTile(5, "Au")}
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  Özel imalat                                                                 */
/* -------------------------------------------------------------------------- */
export function CustomManufacturing({ locale }: { locale: Locale }) {
  const d = getDict(locale);
  const years = yearsOfCraft();
  return (
    <section id="ozel-imalat" data-nav="light" data-nav-label={d.custom.eyebrow} className="overflow-hidden bg-paper py-28 text-graphite sm:py-36">
      <div className="container-x grid items-center gap-14 lg:grid-cols-[1fr_1.15fr] lg:gap-20">
        <div>
          <SectionHeader tone="light" align="left" size="headline" eyebrow={d.custom.eyebrow} title={d.custom.title} />
          <Reveal as="p" delay={0.1} className="mt-6 max-w-[32rem] text-[length:var(--text-lede)] leading-[1.45] text-steel">
            {fill(d.custom.text, years)}
          </Reveal>
          <Reveal delay={0.2} className="mt-9">
            <Button href={href(locale, "contact")} variant="dark" size="lg" iconEnd={<ArrowUpRight />}>
              {d.custom.cta}
            </Button>
          </Reveal>
        </div>
        <ExpandOnScroll className="relative aspect-[4/3] w-full shadow-[0_50px_100px_-50px_rgba(0,0,0,0.45)]">
          <Picture k="editorial/e3-kalip" alt={d.custom.eyebrow} sizes="(min-width:1024px) 680px, 100vw" fill imgClassName="object-cover" />
        </ExpandOnScroll>
      </div>
      <div className="mt-24 space-y-3 sm:mt-28">
        <Marquee
          items={d.custom.items}
          duration={55}
          itemClassName="font-display text-[clamp(2.25rem,1.4rem+3.6vw,5rem)] font-semibold tracking-[-0.04em] text-graphite whitespace-nowrap"
          separator={<span className="mx-[0.5em] font-serif text-[clamp(2.25rem,1.4rem+3.6vw,5rem)] text-gold-deep italic">·</span>}
        />
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  Hikâye                                                                      */
/* -------------------------------------------------------------------------- */
export function Heritage({ locale }: { locale: Locale }) {
  const d = getDict(locale);
  return (
    <section data-nav="dark" data-nav-label={d.heritage.eyebrow} className="relative overflow-hidden bg-ink pt-16 pb-28 sm:pt-20 sm:pb-40">
      <Parallax offset={50} className="pointer-events-none select-none">
        <p
          aria-hidden
          className="bg-[linear-gradient(180deg,rgba(226,192,128,0.42),rgba(212,174,106,0.03)_82%)] bg-clip-text text-center font-display text-[33vw] leading-[0.8] font-semibold tracking-[-0.07em] text-transparent lg:text-[25vw]"
        >
          1979
        </p>
      </Parallax>
      <div className="relative container-x -mt-[12vw] grid items-center gap-14 lg:-mt-[9vw] lg:grid-cols-2 lg:gap-20">
        <Reveal className="relative aspect-[5/4] overflow-hidden rounded-[16px] ring-1 ring-white/[0.06]">
          <Parallax offset={30} className="absolute -inset-[8%]">
            <Picture k="editorial/e1-altin-sarim" alt={d.heritage.eyebrow} sizes="(min-width:1024px) 600px, 100vw" fill imgClassName="object-cover" />
          </Parallax>
        </Reveal>
        <div>
          <SectionHeader align="left" size="headline" eyebrow={d.heritage.eyebrow} title={d.heritage.title} />
          <Reveal as="p" delay={0.1} className="mt-6 text-[length:var(--text-lede)] leading-[1.5] text-white/60">
            {d.heritage.text}
          </Reveal>
          <Reveal delay={0.2} className="mt-8 text-[17px]">
            <ChevronLink href={href(locale, "about")}>{d.heritage.link}</ChevronLink>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  İletişim çağrısı                                                            */
/* -------------------------------------------------------------------------- */
export function ContactCTA({ locale, title, text, eyebrow }: { locale: Locale; title?: string; text?: string; eyebrow?: string }) {
  const d = getDict(locale);
  const wa = whatsappLink(locale === "tr" ? "Merhaba, bilgi almak istiyorum." : "Hello, I'd like some information.");
  const actions = [
    { href: `tel:${site.phone.e164}`, icon: <Phone />, label: d.common.call, value: site.phone.display },
    ...(wa ? [{ href: wa, icon: <WhatsApp />, label: d.common.whatsapp, value: site.mobile.display }] : []),
    { href: `mailto:${site.email}`, icon: <Mail />, label: d.common.email, value: site.email },
    { href: mapsDirections, icon: <Directions />, label: d.common.directions, value: `${site.address.district} / ${site.address.city}` },
  ];
  return (
    <section data-nav="light" data-nav-label={eyebrow ?? d.cta.eyebrow} className="bg-white py-28 text-graphite sm:py-36">
      <div className="container-x">
        <SectionHeader tone="light" eyebrow={eyebrow ?? d.cta.eyebrow} title={title ?? d.cta.title} lede={text ?? d.cta.text} />
        <div className="mx-auto mt-14 grid max-w-[74rem] gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {actions.map((a, i) => (
            <Reveal key={a.label} delay={i * 0.07}>
              <a
                href={a.href}
                target={a.href.startsWith("http") ? "_blank" : undefined}
                rel={a.href.startsWith("http") ? "noopener noreferrer" : undefined}
                className="group flex h-full flex-col rounded-[16px] bg-paper p-6 transition-[transform,box-shadow,background-color] duration-500 ease-[var(--ease-out-expo)] hover:-translate-y-1 hover:bg-white hover:shadow-[0_30px_60px_-30px_rgba(0,0,0,0.25)]"
              >
                <span className="grid size-11 place-items-center rounded-full bg-graphite text-[20px] text-white transition-colors duration-300 group-hover:bg-gold-deep">
                  {a.icon}
                </span>
                <span className="mt-8 text-[17px] font-semibold tracking-[-0.01em]">{a.label}</span>
                <span className="mt-1 text-[14px] [overflow-wrap:anywhere] text-steel">{a.value}</span>
              </a>
            </Reveal>
          ))}
        </div>
        <Reveal as="p" delay={0.2} className="mt-10 text-center text-[14px] text-steel">
          {fullAddress}
          <span className="mt-2 block font-medium">{d.common.hours} · {site.hours[locale]}</span>
        </Reveal>
      </div>
    </section>
  );
}
