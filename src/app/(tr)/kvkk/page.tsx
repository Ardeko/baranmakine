import { PrivacyPage } from "@/components/pages/PrivacyPage";
import { pageMetadata } from "@/lib/seo";
import { routeAlternates } from "@/i18n/routes";

export const metadata = pageMetadata({
  locale: "tr",
  title: "KVKK Aydınlatma Metni",
  description: "Baran Makine kişisel verilerin korunması hakkında aydınlatma metni.",
  alternates: routeAlternates("privacy"),
});

export default function Page() {
  return <PrivacyPage locale="tr" />;
}
