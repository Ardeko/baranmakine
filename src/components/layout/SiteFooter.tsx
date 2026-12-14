import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { FooterWordmark } from "./FooterWordmark";
import { Button } from "@/components/ui/Button";
import { Phone, WhatsApp } from "@/components/ui/Icons";
import { families } from "@/content/products";
import { site, whatsappLink, mapsLink } from "@/content/site";
import type { Locale } from "@/i18n/config";
import { getDict } from "@/i18n/dict";
import { href } from "@/i18n/routes";

export function SiteFooter({ locale }: { locale: Locale }) {
  const d = getDict(locale);
  const wa = whatsappLink();
  const year = new Date().getFullYear();
  const col = "text-[13px] font-semibold uppercase tracking-[0.16em] text-white/55";
  const link = "text-[15px] text-white/70 transition-colors hover:text-white";

  return (
    <footer data-nav="dark" data-nav-label="Baran Makine" className="relative overflow-hidden bg-ink text-white">
      <div className="hairline container-x text-white" />
      <div className="container-x pt-20 pb-10 sm:pt-24">
        <div className="flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-md">
            <Logo />
            <p className="mt-6 text-[15px] leading-relaxed text-white/55">{d.footer.tagline}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button href={`tel:${site.phone.e164}`} variant="light" icon={<Phone />}>
              {site.phone.display}
            </Button>
            {wa && (
              <Button href={wa} variant="glass-dark" icon={<WhatsApp />}>
                WhatsApp
              </Button>
            )}
          </div>
        </div>

        <div className="mt-16 grid grid-cols-2 gap-x-6 gap-y-12 lg:grid-cols-4">
          <nav aria-label={d.footer.products} className="col-span-1">
            <h2 className={col}>{d.footer.products}</h2>
            <ul className="mt-5 space-y-3">
              {families.map((f) => (
                <li key={f.id}>
                  <a href={`${href(locale, "products")}#${f.id}`} className={link}>
                    {f.name[locale]}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label={d.footer.company}>
            <h2 className={col}>{d.footer.company}</h2>
            <ul className="mt-5 space-y-3">
              <li>
                <Link href={href(locale, "about")} className={link}>
                  {d.nav.about}
                </Link>
              </li>
              <li>
                <Link href={href(locale, "home", "ozel-imalat")} className={link}>
                  {d.nav.custom}
                </Link>
              </li>
              <li>
                <Link href={href(locale, "contact")} className={link}>
                  {d.nav.contact}
                </Link>
              </li>
              <li>
                <Link href={href(locale, "privacy")} className={link}>
                  {d.footer.privacy}
                </Link>
              </li>
            </ul>
          </nav>
          <div className="col-span-2">
            <h2 className={col}>{d.footer.contact}</h2>
            <address className="mt-5 space-y-3 not-italic">
              <a href={mapsLink} target="_blank" rel="noopener noreferrer" className={`${link} block leading-relaxed`}>
                {site.address.street}
                <br />
                {site.address.building}
                <br />
                {site.address.district} / {site.address.city}
              </a>
              <p className="text-[15px] text-white/70">
                {d.common.hours} · <span className="text-gold-light">{site.hours[locale]}</span>
              </p>
              <p className="flex flex-wrap gap-x-5 gap-y-2 pt-1">
                <a href={`tel:${site.phone.e164}`} className={link}>
                  <span className="text-white/55">{d.common.phone}</span> {site.phone.display}
                </a>
                <a href={`tel:${site.mobile.e164}`} className={link}>
                  <span className="text-white/55">{d.common.mobile}</span> {site.mobile.display}
                </a>
              </p>
              <a href={`mailto:${site.email}`} className={`${link} block`}>
                {site.email}
              </a>
            </address>
          </div>
        </div>
      </div>

      {/* Dev logotip — imleçle altın spot ışığı */}
      <div className="container-x pt-6 pb-10 sm:pb-14">
        <FooterWordmark />
      </div>

      <div className="border-t border-white/[0.07]">
        <div className="container-x flex flex-col gap-3 py-6 text-[12.5px] text-white/55 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {site.name}. {d.footer.rights}
          </p>
          <p className="flex items-center gap-4">
            <span>{d.footer.madeIn}</span>
            <span className="flex gap-2">
              <Link href="/" hrefLang="tr" className={locale === "tr" ? "text-white/80" : "hover:text-white/80"}>
                TR
              </Link>
              <span>/</span>
              <Link href="/en/" hrefLang="en" className={locale === "en" ? "text-white/80" : "hover:text-white/80"}>
                EN
              </Link>
            </span>
          </p>
        </div>
      </div>
    </footer>
  );
}
