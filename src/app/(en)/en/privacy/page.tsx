import { PrivacyPage } from "@/components/pages/PrivacyPage";
import { pageMetadata } from "@/lib/seo";
import { routeAlternates } from "@/i18n/routes";

export const metadata = pageMetadata({
  locale: "en",
  title: "Privacy Notice",
  description: "How Baran Makine processes personal data.",
  alternates: routeAlternates("privacy"),
});

export default function Page() {
  return <PrivacyPage locale="en" />;
}
