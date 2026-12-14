import { notFound } from "next/navigation";
import { ProductPage } from "@/components/pages/ProductPage";
import { fullName, productBySlug, products } from "@/content/products";
import { productAlternates } from "@/i18n/routes";
import { pageMetadata } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug.tr }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = productBySlug("tr", slug);
  if (!p) return {};
  return pageMetadata({
    locale: "tr",
    title: fullName(p, "tr"),
    description: p.summary.tr,
    alternates: productAlternates(p.id),
    image: `/og/${p.id}-tr.jpg`,
  });
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = productBySlug("tr", slug);
  if (!p) notFound();
  return <ProductPage locale="tr" product={p} />;
}
