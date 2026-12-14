import { Hero } from "@/components/home/Hero";
import { ProcessStory, type ProcessItem } from "@/components/home/ProcessStory";
import { ContactCTA, CustomManufacturing, Engineering, Heritage, Lineup, Precision } from "@/components/home/Sections";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { JsonLd } from "@/components/seo/JsonLd";
import { productById, fullName } from "@/content/products";
import type { Locale } from "@/i18n/config";
import { getDict } from "@/i18n/dict";
import { href, productHref } from "@/i18n/routes";
import { organizationLd } from "@/lib/seo";

const processProducts = ["astar-dort-bicakli-kollu", "sarma-kollu", "testere-kabinli", "kaynak-kesme"];

export function HomePage({ locale }: { locale: Locale }) {
  const d = getDict(locale);

  const items: ProcessItem[] = d.process.steps.map((s, i) => {
    const p = productById(processProducts[i])!;
    return {
      ...s,
      href: productHref(locale, p.id),
      imageKey: `products/${p.id}/hero`,
      alt: fullName(p, locale),
    };
  });

  return (
    <>
      <JsonLd data={organizationLd(locale)} />
      <Hero copy={d.hero} productsHref={href(locale, "products")} />
      <Lineup locale={locale} />

      <section data-nav="light" data-nav-label={d.process.eyebrow} className="bg-paper py-20 text-graphite lg:py-24">
        <div className="container-x">
          <SectionHeader tone="light" eyebrow={d.process.eyebrow} title={d.process.title} lede={d.process.lede} />
          <div className="mt-12 lg:mt-16">
            <ProcessStory items={items} />
          </div>
        </div>
      </section>
      <Precision locale={locale} />
      <Engineering locale={locale} />
      <CustomManufacturing locale={locale} />
      <Heritage locale={locale} />
      <ContactCTA locale={locale} />
    </>
  );
}
