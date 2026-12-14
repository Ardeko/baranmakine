import { notFound } from "next/navigation";
import { ProductPage } from "@/components/pages/ProductPage";
import { fullName, productBySlug, products } from "@/content/products";
import { productAlternates } from "@/i18n/routes";
import { pageMetadata } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug.en }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = productBySlug("en", slug);
  if (!p) return {};
  return pageMetadata({
    locale: "en",
    title: fullName(p, "en"),
    description: p.summary.en,
    alternates: productAlternates(p.id),
    image: `/og/${p.id}-en.jpg`,
  });
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = productBySlug("en", slug);
  if (!p) notFound();
  return <ProductPage locale="en" product={p} />;
}
