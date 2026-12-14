import { ContactCTA } from "@/components/home/Sections";
import { MapEmbed } from "@/components/contact/MapEmbed";
import { Picture } from "@/components/ui/Picture";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { ExpandOnScroll } from "@/components/ui/motion";
import { Reveal } from "@/components/ui/reveal";
import { JsonLd } from "@/components/seo/JsonLd";
import { mapsDirections, mapsEmbed, site, yearsOfCraft } from "@/content/site";
import type { Locale } from "@/i18n/config";
import { getDict } from "@/i18n/dict";
import { href } from "@/i18n/routes";
import { breadcrumbLd, organizationLd } from "@/lib/seo";
import { stripEm } from "@/lib/cn";

export function AboutPage({ locale }: { locale: Locale }) {
  const d = getDict(locale);
  const a = d.about;
  const years = yearsOfCraft();

  return (
    <>
      <JsonLd data={organizationLd(locale)} />
      <JsonLd
        data={breadcrumbLd([
          { name: d.a11y.home, path: href(locale, "home") },
          { name: d.nav.about, path: href(locale, "about") },
        ])}
      />

      {/* Hero */}
      <section data-nav="dark" data-nav-label={a.eyebrow} className="relative overflow-hidden bg-ink pt-36 pb-20 text-white sm:pt-44 sm:pb-28">
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_0%,rgba(212,174,106,0.14),transparent_70%)]" />
        <div className="relative container-x">
          <SectionHeader as="h1" eyebrow={a.eyebrow} title={a.title} lede={a.lede} />
          <div className="mt-16 sm:mt-20">
            <ExpandOnScroll className="relative aspect-[16/10] w-full sm:aspect-[21/9]">
              <Picture k="editorial/e2-bilezik" alt={a.eyebrow} priority sizes="(min-width:1240px) 1160px, 100vw" fill imgClassName="object-cover" />
              <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
              <div className="absolute bottom-6 left-6 flex items-baseline gap-3 sm:bottom-10 sm:left-10">
                <span className="font-display text-[clamp(3rem,2rem+4vw,6rem)] leading-none font-semibold tracking-[-0.05em] text-gold">{years}</span>
                <span className="max-w-[10rem] text-[14px] leading-snug text-white/70">{d.precision.stats[3].unit} · {d.precision.stats[3].label}</span>
              </div>
            </ExpandOnScroll>
          </div>
        </div>
      </section>

      {/* Hikâye */}
      <section data-nav="light" data-nav-label={d.heritage.eyebrow} className="bg-white py-24 text-graphite sm:py-36">
        <div className="container-x grid gap-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-20">
          <div className="lg:sticky lg:top-32 lg:self-start">
            <SectionHeader tone="light" align="left" size="headline" eyebrow={d.heritage.eyebrow} title={a.storyTitle} />
          </div>
          <div className="space-y-8">
            {a.story.map((para, i) => (
              <Reveal
                key={i}
                as="p"
                delay={i * 0.05}
                className={i === 0 ? "font-display text-[clamp(1.5rem,1.1rem+1.4vw,2.4rem)] leading-[1.25] font-medium tracking-[-0.02em]" : "text-[length:var(--text-lede)] leading-[1.6] text-steel"}
              >
                {para}
              </Reveal>
            ))}
          </div>
        </div>

        {/* Zaman çizelgesi */}
        <div className="container-x mt-24 sm:mt-32">
          <ol className="relative grid gap-10 sm:grid-cols-3 sm:gap-6">
            <div aria-hidden className="absolute top-[2.1rem] right-0 left-0 hidden h-px bg-gradient-to-r from-gold-deep/50 via-gold-deep/20 to-transparent sm:block" />
            {a.timeline.map((t, i) => (
              <Reveal as="li" key={t.year} delay={i * 0.1} className="relative">
                <span className="relative z-10 inline-flex bg-white pr-4 font-serif text-[2.6rem] leading-none text-gold-deep italic">{t.year}</span>
                <h3 className="mt-6 font-display text-[1.35rem] font-semibold tracking-[-0.02em]">{t.title}</h3>
                <p className="mt-2 max-w-xs text-[15.5px] leading-relaxed text-steel">{t.text}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* Neler üretiyoruz */}
      <section data-nav="light" data-nav-label={stripEm(a.makeTitle)} className="bg-paper py-24 text-graphite sm:py-36">
        <div className="container-x">
          <SectionHeader tone="light" eyebrow={d.custom.eyebrow} title={a.makeTitle} />
          <ul className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {a.make.map((m, i) => (
              <Reveal as="li" key={m.title} delay={(i % 3) * 0.07} className="rounded-[16px] bg-white p-7 sm:p-8">
                <span className="font-serif text-[2rem] leading-none text-gold-deep italic">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-7 font-display text-[1.35rem] font-semibold tracking-[-0.02em]">{m.title}</h3>
                <p className="mt-2 text-[15.5px] leading-relaxed text-steel">{m.text}</p>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* Nasıl çalışıyoruz */}
      <section data-nav="dark" data-nav-label={stripEm(a.valuesTitle)} className="relative overflow-hidden bg-ink py-24 text-white sm:py-36">
        <div className="container-x grid items-center gap-14 lg:grid-cols-2 lg:gap-20">
          <div>
            <SectionHeader align="left" size="headline" eyebrow={d.engineering.eyebrow} title={a.valuesTitle} />
            <ul className="mt-12 space-y-8">
              {a.values.map((v, i) => (
                <Reveal as="li" key={v.title} delay={i * 0.08} className="grid grid-cols-[auto_1fr] gap-5">
                  <span className="mt-1 grid size-9 place-items-center rounded-full bg-gold/15 font-display text-[14px] font-semibold text-gold">{i + 1}</span>
                  <div>
                    <h3 className="font-display text-[1.3rem] font-semibold tracking-[-0.02em]">{v.title}</h3>
                    <p className="mt-1.5 text-[15.5px] leading-relaxed text-white/60">{v.text}</p>
                  </div>
                </Reveal>
              ))}
            </ul>
          </div>
          <Reveal className="relative aspect-square overflow-hidden rounded-[16px] ring-1 ring-white/[0.06]">
            <Picture k="details/d1-hadde-yuvasi" alt={a.valuesTitle.replace(/\*/g, "")} sizes="(min-width:1024px) 560px, 100vw" fill imgClassName="object-cover" />
          </Reveal>
        </div>
      </section>

      {/* Konum */}
      <section data-nav="dark" data-nav-label={d.contact.mapTitle} className="bg-ink pb-24 text-white sm:pb-36">
        <div className="container-x">
          <Reveal as="h2" className="font-display text-[length:var(--text-headline)] leading-[1.06] font-semibold tracking-display">
            {d.contact.visit}
          </Reveal>
          <Reveal delay={0.1} className="mt-10">
            <MapEmbed
              className="sm:aspect-[16/8]"
              embedSrc={mapsEmbed}
              hours={site.hours[locale]}
              hoursLabel={d.common.hours}
              directionsHref={mapsDirections}
              address={[site.address.street, site.address.building, `${site.address.district} / ${site.address.city}`]}
              labels={{ load: d.contact.mapLoad, note: d.contact.mapNote, directions: d.common.directions, title: d.contact.mapTitle }}
            />
          </Reveal>
        </div>
      </section>

      <ContactCTA locale={locale} />
    </>
  );
}
