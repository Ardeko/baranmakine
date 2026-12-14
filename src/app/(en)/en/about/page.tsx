import { AboutPage } from "@/components/pages/AboutPage";
import { pageMetadata } from "@/lib/seo";
import { routeAlternates } from "@/i18n/routes";

export const metadata = pageMetadata({
  locale: "en",
  title: "About",
  description: "Founded in 1979 as Baran Kardeşler, Baran Makine still builds jewelry machinery in its original workshop in Bayrampaşa, Istanbul.",
  alternates: routeAlternates("about"),
});

export default function Page() {
  return <AboutPage locale="en" />;
}
