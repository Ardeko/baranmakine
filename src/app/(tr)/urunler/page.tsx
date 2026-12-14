import { ProductsPage } from "@/components/pages/ProductsPage";
import { pageMetadata } from "@/lib/seo";
import { routeAlternates } from "@/i18n/routes";

export const metadata = pageMetadata({
  locale: "tr",
  title: "Kuyumcu Makineleri",
  description:
    "Astar kesme makasları, kaynak kesme makası, şarnel sarma makineleri, şarnel testereleri ve şarnel haddeleri. Tüm modeller Bayrampaşa'daki atölyemizde üretilir.",
  alternates: routeAlternates("products"),
});

export default function Page() {
  return <ProductsPage locale="tr" />;
}
