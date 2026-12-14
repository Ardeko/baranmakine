import { AboutPage } from "@/components/pages/AboutPage";
import { pageMetadata } from "@/lib/seo";
import { routeAlternates } from "@/i18n/routes";

export const metadata = pageMetadata({
  locale: "tr",
  title: "Hakkımızda",
  description: "1979'da Baran Kardeşler adıyla başlayan yolculuk, bugün Baran Makine olarak Bayrampaşa'daki atölyemizde sürüyor.",
  alternates: routeAlternates("about"),
});

export default function Page() {
  return <AboutPage locale="tr" />;
}
