import { fullAddress, site } from "@/content/site";
import { ContactPage } from "@/components/pages/ContactPage";
import { pageMetadata } from "@/lib/seo";
import { routeAlternates } from "@/i18n/routes";

export const metadata = pageMetadata({
  locale: "tr",
  title: "İletişim",
  description: `Baran Makine · ${site.phone.display} · ${fullAddress} · ${site.hours.tr}`,
  alternates: routeAlternates("contact"),
});

export default function Page() {
  return <ContactPage locale="tr" />;
}
