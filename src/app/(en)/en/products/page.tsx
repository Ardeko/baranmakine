import { ProductsPage } from "@/components/pages/ProductsPage";
import { pageMetadata } from "@/lib/seo";
import { routeAlternates } from "@/i18n/routes";

export const metadata = pageMetadata({
  locale: "en",
  title: "Jewelry Machinery",
  description:
    "Strip cutting shears, solder cutting shear, tube winding machines, tube saws and tube winding dies — all built in our workshop in Istanbul.",
  alternates: routeAlternates("products"),
});

export default function Page() {
  return <ProductsPage locale="en" />;
}
