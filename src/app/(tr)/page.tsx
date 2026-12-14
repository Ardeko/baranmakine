import { HomePage } from "@/components/pages/HomePage";
import { pageMetadata } from "@/lib/seo";
import { routeAlternates } from "@/i18n/routes";

export const metadata = pageMetadata({ locale: "tr", alternates: routeAlternates("home") });

export default function Page() {
  return <HomePage locale="tr" />;
}
