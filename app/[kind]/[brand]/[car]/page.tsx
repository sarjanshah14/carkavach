import type { Metadata } from "next";
import { Listing } from "@/components/listing";
import { brandsOf, carsOf, KINDS, kindSlugs, type KindSlug } from "@/lib/shop";

export const dynamicParams = false;
export const generateStaticParams = () =>
  kindSlugs.flatMap((kind) => brandsOf(KINDS[kind].kind).flatMap((b) => carsOf(b.items).map((c) => ({ kind, brand: b.slug, car: c.slug }))));

export async function generateMetadata({ params }: PageProps<"/[kind]/[brand]/[car]">): Promise<Metadata> {
  const { kind, brand, car } = await params;
  const { name, kind: k } = KINDS[kind as KindSlug];
  const b = brandsOf(k).find((x) => x.slug === brand);
  return { title: `${b?.name} ${carsOf(b?.items ?? []).find((c) => c.slug === car)?.name} ${name.toLowerCase().replace("ppf", "PPF")}` };
}

export default async function CarPage({ params }: PageProps<"/[kind]/[brand]/[car]">) {
  const { kind, brand, car } = await params;
  return <Listing kind={kind as KindSlug} brand={brand} car={car} />;
}
