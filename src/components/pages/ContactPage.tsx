import { ContactForm } from "@/components/contact/ContactForm";
import { CopyButton } from "@/components/contact/CopyButton";
import { MapEmbed } from "@/components/contact/MapEmbed";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Reveal } from "@/components/ui/reveal";
import { Directions, Mail, MapPin, Phone, WhatsApp } from "@/components/ui/Icons";
import { JsonLd } from "@/components/seo/JsonLd";
import { families, fullName, productsInFamily } from "@/content/products";
import { fullAddress, mapsDirections, mapsEmbed, site, whatsappLink } from "@/content/site";
import type { Locale } from "@/i18n/config";
import { getDict } from "@/i18n/dict";
import { href } from "@/i18n/routes";
import { breadcrumbLd, organizationLd } from "@/lib/seo";

function ClockIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="1em"
      height="1em"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7.5V12l3 2" />
    </svg>
  );
}

export function ContactPage({ locale }: { locale: Locale }) {
  const d = getDict(locale);
  const c = d.contact;
  const wa = whatsappLink(locale === "tr" ? "Merhaba, bilgi almak istiyorum." : "Hello, I'd like some information.");
  const [emailUser, emailDomain] = site.email.split("@");

  const hoursLabel = d.common.hours;
  const copyEmailAria = locale === "tr" ? "E-posta adresini kopyala" : "Copy email address";
  const copyAddressAria = locale === "tr" ? "Adresi kopyala" : "Copy address";

  const rows = [
    {
      id: "phone",
      icon: <Phone />,
      label: d.common.phone,
      value: site.phone.display,
      href: `tel:${site.phone.e164}`,
      action: d.common.call,
      isEmail: false,
      copy: undefined as string | undefined,
    },
    {
      id: "mobile",
      icon: <WhatsApp />,
      label: `${d.common.mobile}${wa ? " · WhatsApp" : ""}`,
      value: site.mobile.display,
      href: wa ?? `tel:${site.mobile.e164}`,
      action: wa ? d.common.whatsapp : d.common.call,
      isEmail: false,
      copy: undefined as string | undefined,
    },
    {
      id: "email",
      icon: <Mail />,
      label: d.common.email,
      value: site.email,
      href: `mailto:${site.email}`,
      action: d.common.email,
      isEmail: true,
      copy: site.email,
    },
  ];

  return (
    <>
      <JsonLd data={organizationLd(locale)} />
      <JsonLd
        data={breadcrumbLd([
          { name: d.a11y.home, path: href(locale, "home") },
          { name: d.nav.contact, path: href(locale, "contact") },
        ])}
      />

      <section
        data-nav="light"
        data-nav-label={c.eyebrow}
        className="relative overflow-hidden bg-paper pt-36 pb-24 text-graphite sm:pt-44 sm:pb-32"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[520px] bg-[radial-gradient(65%_55%_at_50%_0%,rgba(212,174,106,0.11),transparent_72%)]"
        />

        <div className="relative container-x">
          <SectionHeader as="h1" tone="light" eyebrow={c.eyebrow} title={c.title} lede={c.lede} />

          <div className="mt-12 grid items-start gap-6 lg:mt-20 lg:grid-cols-[minmax(0,0.88fr)_minmax(0,1.12fr)] lg:gap-8">
            {/* İletişim kanalları ve atölye bilgileri */}
            <div className="space-y-3.5">
              {rows.map((r, i) => {
                const isExternal = r.href.startsWith("http");
                return (
                  <Reveal key={r.id} delay={i * 0.06} y={18} blur={6} duration={0.85}>
                    <div className="group flex flex-col gap-3.5 rounded-[16px] bg-white p-5 shadow-[0_12px_32px_-24px_rgba(13,15,46,0.18)] ring-1 ring-graphite/[0.07] transition-[box-shadow,transform] duration-300 hover:shadow-[0_20px_44px_-26px_rgba(13,15,46,0.22)] hover:ring-gold-deep/30 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                      <div className="flex min-w-0 flex-1 items-start gap-3.5 sm:items-center">
                        <span className="grid size-11 shrink-0 place-items-center rounded-[14px] bg-graphite text-[19px] text-white transition-colors duration-300 group-hover:bg-gold-deep">
                          {r.icon}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-[12.5px] font-semibold tracking-[0.06em] text-steel uppercase">{r.label}</p>
                          <a
                            href={r.href}
                            target={isExternal ? "_blank" : undefined}
                            rel={isExternal ? "noopener noreferrer" : undefined}
                            className={
                              r.isEmail
                                ? "mt-1 block break-words [overflow-wrap:anywhere] font-display text-[1rem] leading-snug font-semibold tracking-[-0.015em] text-graphite transition-colors hover:text-gold-deep sm:text-[1.08rem]"
                                : "mt-0.5 block font-display text-[1.2rem] leading-snug font-semibold tracking-[-0.02em] text-graphite tabular-nums transition-colors hover:text-gold-deep sm:text-[1.25rem]"
                            }
                          >
                            {r.isEmail && emailDomain ? (
                              <>
                                {emailUser}@<wbr />
                                {emailDomain}
                              </>
                            ) : (
                              r.value
                            )}
                          </a>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center pl-[58px] sm:pl-0">
                        {r.copy ? (
                          <CopyButton
                            value={r.copy}
                            labels={{ copy: d.common.copy, copied: d.common.copied }}
                            ariaLabel={copyEmailAria}
                            className="bg-paper text-graphite ring-1 ring-graphite/[0.08] hover:bg-mist/75"
                          />
                        ) : (
                          <a
                            href={r.href}
                            target={isExternal ? "_blank" : undefined}
                            rel={isExternal ? "noopener noreferrer" : undefined}
                            className="inline-flex min-h-9 items-center justify-center rounded-[14px] bg-paper px-4 py-1.5 text-[13px] font-semibold text-graphite ring-1 ring-graphite/[0.08] transition-[background-color,color,transform] duration-200 hover:bg-graphite hover:text-white active:scale-[0.97]"
                          >
                            {r.action}
                          </a>
                        )}
                      </div>
                    </div>
                  </Reveal>
                );
              })}

              <Reveal delay={0.18} y={18} blur={6} duration={0.85}>
                <div className="rounded-[16px] bg-white p-5 shadow-[0_12px_32px_-24px_rgba(13,15,46,0.18)] ring-1 ring-graphite/[0.07] sm:p-6">
                  <div className="flex items-start gap-3.5">
                    <span className="grid size-11 shrink-0 place-items-center rounded-[14px] bg-graphite text-[19px] text-gold-light">
                      <MapPin />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[12.5px] font-semibold tracking-[0.06em] text-steel uppercase">{d.common.address}</p>
                      <address className="mt-1.5 text-[15.5px] leading-relaxed font-medium text-graphite not-italic">
                        {site.address.street},
                        <br />
                        {site.address.building},
                        <br />
                        {site.address.district} / {site.address.city}
                      </address>

                      {site.hours && (
                        <div className="mt-4 flex flex-wrap items-center gap-x-2.5 gap-y-1 border-t border-graphite/[0.07] pt-4 text-[14px]">
                          <span className="inline-flex items-center gap-1.5 font-medium text-steel">
                            <span className="text-[16px] text-gold-deep">
                              <ClockIcon />
                            </span>
                            {hoursLabel}
                          </span>
                          <span className="font-semibold text-graphite tabular-nums">{site.hours[locale]}</span>
                        </div>
                      )}

                      <div className="mt-5 flex flex-wrap items-center gap-2.5">
                        <a
                          href={mapsDirections}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-10 items-center gap-1.5 rounded-[14px] bg-graphite px-4 py-2 text-[13.5px] font-semibold text-white transition-[background-color,transform] duration-200 hover:bg-navy active:scale-[0.98]"
                        >
                          <Directions className="text-gold-light" />
                          <span>{d.common.directions}</span>
                        </a>
                        <CopyButton
                          value={fullAddress}
                          labels={{ copy: d.common.copy, copied: d.common.copied }}
                          ariaLabel={copyAddressAria}
                          className="min-h-10 bg-paper text-graphite ring-1 ring-graphite/[0.08] hover:bg-mist/75"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </Reveal>
            </div>

            {/* İletişim formu */}
            <Reveal delay={0.1} y={20} blur={6} duration={0.9}>
              <div id="teklif" className="rounded-[18px] bg-white p-6 shadow-[0_32px_70px_-42px_rgba(13,15,46,0.22)] ring-1 ring-graphite/[0.07] sm:p-9 lg:p-10">
                <div aria-hidden="true" className="h-[2px] w-11 rounded-full bg-gold" />
                <h2 className="mt-4 font-display text-[1.75rem] leading-tight font-semibold tracking-[-0.025em] text-graphite sm:text-[1.95rem]">
                  {c.formTitle}
                </h2>
                <p className="mt-2 text-[15.5px] leading-relaxed text-steel">{c.formLede}</p>
                <div className="mt-8">
                  <ContactForm
                    locale={locale}
                    endpoint={site.formEndpoint}
                    products={families.flatMap((f) => productsInFamily(f.id)).map((p) => ({ id: p.id, label: fullName(p, locale) }))}
                    labels={{
                      ...c.fields,
                      submit: c.submit,
                      sending: c.sending,
                      success: c.success,
                      error: c.error,
                      errorRequired: c.errorRequired,
                      errorContact: c.errorContact,
                      errorEmail: c.errorEmail,
                      errorConsent: c.errorConsent,
                      sendViaWhatsApp: c.sendViaWhatsApp,
                      sendViaEmail: c.sendViaEmail,
                    }}
                    privacyHref={href(locale, "privacy")}
                    whatsapp={site.whatsapp}
                    email={site.email}
                  />
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section data-nav="dark" data-nav-label={c.mapTitle} className="relative overflow-hidden bg-ink py-24 text-white sm:py-32">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[360px] bg-[radial-gradient(55%_60%_at_50%_0%,rgba(212,174,106,0.10),transparent_72%)]"
        />
        <div className="relative container-x">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <SectionHeader align="left" size="headline" eyebrow={c.mapTitle} title={c.visit} />

          </div>

          <Reveal delay={0.1} y={18} blur={6} className="mt-10">
            <MapEmbed
              className="sm:aspect-[16/8]"
              embedSrc={mapsEmbed}
              directionsHref={mapsDirections}
              address={[`${site.address.street},`, `${site.address.building},`, `${site.address.district} / ${site.address.city}`]}
              hours={site.hours?.[locale]}
              hoursLabel={hoursLabel}
              copyValue={fullAddress}
              copyLabels={{ copy: d.common.copy, copied: d.common.copied }}
              copyAriaLabel={copyAddressAria}
              labels={{ load: c.mapLoad, note: c.mapNote, directions: d.common.directions, title: c.mapTitle }}
            />
          </Reveal>
        </div>
      </section>
    </>
  );
}
