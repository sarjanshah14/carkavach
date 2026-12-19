import type { Metadata } from "next";
import { Listing } from "@/components/listing";
import { brandsOf, KINDS, kindSlugs, type KindSlug } from "@/lib/shop";

export const dynamicParams = false;
export const generateStaticParams = () =>
  kindSlugs.flatMap((kind) => brandsOf(KINDS[kind].kind).map((b) => ({ kind, brand: b.slug })));

export async function generateMetadata({ params }: PageProps<"/[kind]/[brand]">): Promise<Metadata> {
  const { kind, brand } = await params;
  const { name, kind: k } = KINDS[kind as KindSlug];
  return { title: `${brandsOf(k).find((b) => b.slug === brand)?.name} ${name.toLowerCase().replace("ppf", "PPF")}` };
}

export default async function BrandPage({ params }: PageProps<"/[kind]/[brand]">) {
  const { kind, brand } = await params;
  return <Listing kind={kind as KindSlug} brand={brand} />;
}
