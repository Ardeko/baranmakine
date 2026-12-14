import { Reveal } from "@/components/ui/reveal";
import { privacy, privacyUpdated } from "@/content/privacy";
import type { Locale } from "@/i18n/config";
import { getDict } from "@/i18n/dict";

export function PrivacyPage({ locale }: { locale: Locale }) {
  const d = getDict(locale);
  const date = new Intl.DateTimeFormat(locale === "tr" ? "tr-TR" : "en-GB", { dateStyle: "long" }).format(new Date(privacyUpdated));
  return (
    <section data-nav="light" data-nav-label={d.privacy.title} className="bg-white pt-36 pb-24 text-graphite sm:pt-44 sm:pb-32">
      <div className="container-x max-w-[820px]">
        <Reveal as="p" onLoad className="eyebrow text-gold-deep">
          KVKK
        </Reveal>
        <Reveal as="h1" onLoad delay={0.05} className="mt-5 font-display text-[length:var(--text-headline)] leading-[1.06] font-semibold tracking-display">
          {d.privacy.title}
        </Reveal>
        <p className="mt-4 text-[14px] text-steel">
          {d.privacy.updated}: {date}
        </p>
        <div className="mt-14 space-y-12">
          {privacy[locale].map((s) => (
            <Reveal as="section" key={s.heading}>
              <h2 className="font-display text-[1.4rem] font-semibold tracking-[-0.02em]">{s.heading}</h2>
              {s.body.map((p, i) => (
                <p key={i} className="mt-3 text-[16.5px] leading-[1.7] text-steel">
                  {p}
                </p>
              ))}
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
