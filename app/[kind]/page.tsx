import type { Metadata } from "next";
import Link from "next/link";
import { Crumbs } from "@/components/crumbs";
import { Photo } from "@/components/product-card";
import { ProductRow } from "@/components/product-row";
import { brandsOf, carsOf, count, KINDS, kindSlugs, type KindSlug } from "@/lib/shop";

export const dynamicParams = false;
export const generateStaticParams = () => kindSlugs.map((kind) => ({ kind }));

export async function generateMetadata({ params }: PageProps<"/[kind]">): Promise<Metadata> {
  return { title: `${KINDS[(await params).kind as KindSlug].name} by car company` };
}

export default async function KindPage({ params }: PageProps<"/[kind]">) {
  const slug = (await params).kind as KindSlug;
  const brands = brandsOf(KINDS[slug].kind);
  return (
    <>
      <Crumbs trail={[]} here={KINDS[slug].name} />
      <div className="wrap">
        <h1 className="display mt-4 text-3xl md:text-[2.75rem]">{KINDS[slug].name}: choose your car company</h1>
        <ul className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-[repeat(auto-fit,minmax(200px,1fr))] md:gap-6">
          {brands.map((b) => (
            <li key={b.slug}>
              <Link href={`/${slug}/${b.slug}/`} className="group block overflow-hidden rounded-2xl border transition-colors hover:border-foreground">
                <Photo file={(b.items.findLast((p) => p.parts[0] !== "AC panel" && p.parts[0] !== "Instrument cluster") ?? b.items[0]).images[0]} alt="" className="aspect-[4/3] w-full object-bottom" />
                <div className="p-4 md:p-5">
                  <h2 className="display text-xl md:text-2xl">{b.name}</h2>
                  <p className="mt-1 text-sm text-muted-foreground md:text-base">{count(carsOf(b.items).length, "car")}, {count(b.items.length, "product")}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
      {brands.filter((b) => b.items.length > 1).map((b) => (
        <ProductRow key={b.slug} title={b.name} href={`/${slug}/${b.slug}/`} more={`See all ${b.items.length}`} items={b.items.slice(-10).reverse()} />
      ))}
    </>
  );
}
