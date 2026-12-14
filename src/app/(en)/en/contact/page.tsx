import { fullAddress, site } from "@/content/site";
import { ContactPage } from "@/components/pages/ContactPage";
import { pageMetadata } from "@/lib/seo";
import { routeAlternates } from "@/i18n/routes";

export const metadata = pageMetadata({
  locale: "en",
  title: "Contact",
  description: `Baran Makine · ${site.phone.display} · ${fullAddress} · ${site.hours.en}`,
  alternates: routeAlternates("contact"),
});

export default function Page() {
  return <ContactPage locale="en" />;
}
