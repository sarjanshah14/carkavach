import type { Metadata } from "next";
import { Crumbs } from "@/components/crumbs";
import { ProductRow } from "@/components/product-row";
import { ProductView } from "@/components/product-view";
import { carOf, FIELD, KINDS, kindSlugOf, lowest, products, rupees, titleOf } from "@/lib/shop";

export const dynamicParams = false;
export const generateStaticParams = () => products.map(({ slug }) => ({ slug }));
const get = async (params: Promise<{ slug: string }>) => {
  const { slug } = await params;
  return products.find((p) => p.slug === slug)!;
};

export async function generateMetadata({ params }: PageProps<"/product/[slug]">): Promise<Metadata> {
  const p = await get(params);
  return { title: `${titleOf(p)} (${p.years})`, description: `${titleOf(p)} for ${p.years} models from ${rupees(lowest(p).price)} in Bhavnagar. Order on WhatsApp.` };
}

export default async function ProductPage({ params }: PageProps<"/product/[slug]">) {
  const p = await get(params);
  const kind = kindSlugOf(p.kind);
  const more = products.filter((x) => x.brand === p.brand && x.model === p.model && x !== p);
  const base = `/${kind}/${p.brandSlug}/`;
  return (
    <>
      <section className="under-header pb-12 md:pb-20" style={{ backgroundColor: carOf(p)?.field ?? FIELD }}>
        <Crumbs trail={[[KINDS[kind].name, `/${kind}/`], [p.brand, base], [p.model, `${base}${p.modelSlug}/`]]} />
        <ProductView key={p.slug} p={p} />
      </section>
      {more.length > 0 && <ProductRow title={`More for your ${p.model}`} items={more} />}
    </>
  );
}
