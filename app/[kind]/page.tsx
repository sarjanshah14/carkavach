import type { Metadata } from "next";
import Link from "next/link";
import { CarImage } from "@/components/car-image";
import { CarWall } from "@/components/car-wall";
import { Crumbs } from "@/components/crumbs";
import { brandsOf, carOf, carsOf, count, KINDS, kindSlugs, lowest, rupees, starOf, wallOf, type KindSlug } from "@/lib/shop";

export const dynamicParams = false;
export const generateStaticParams = () => kindSlugs.map((kind) => ({ kind }));

export async function generateMetadata({ params }: PageProps<"/[kind]">): Promise<Metadata> {
  return { title: `${KINDS[(await params).kind as KindSlug].name} by car company` };
}

export default async function KindPage({ params }: PageProps<"/[kind]">) {
  const slug = (await params).kind as KindSlug;
  const { kind, name } = KINDS[slug];
  return (
    <>
      <section className="studio under-header">
        <Crumbs trail={[]} here={name} />
        <div className="wrap pt-2 pb-3.5 md:pt-5 md:pb-12">
          <h1 className="display text-xl md:text-7xl">{name}</h1>
          <p className="mt-0.5 text-[0.8125rem] text-muted-foreground md:mt-3 md:text-xl">Choose your car company</p>
        </div>
      </section>
      <ul>
        {brandsOf(kind).map((b) => {
          const cars = carsOf(b.items);
          const star = starOf(b.items);
          const others = cars.map((c) => carOf(c.items[0])).filter((c) => c && c.key !== star?.key).slice(0, 3);
          return (
            <li key={b.slug} className="border-b">
              <Link href={`/${slug}/${b.slug}/`} className="group relative block overflow-hidden outline-offset-[-6px]">
                <span className="absolute inset-0 origin-left scale-x-0 bg-muted transition-transform duration-500 ease-out group-hover:scale-x-100 group-focus-visible:scale-x-100" />
                <span className="wrap relative flex min-h-16 items-center justify-between gap-4 md:min-h-40">
                  <span className="relative z-10 py-2.5 md:py-5">
                    <span className="block text-[0.9375rem] font-semibold md:display md:text-5xl">{b.name}</span>
                    <span className="mt-0.5 block text-xs text-muted-foreground md:mt-1.5 md:text-base">{count(cars.length, "car")}, from {rupees(Math.min(...b.items.map((p) => lowest(p).price)))}</span>
                  </span>
                  <span className="flex shrink-0 items-end self-end pb-2 md:pb-4">
                    {others.map((c) => (
                      <CarImage key={c!.key} car={c} className="-mr-8 hidden w-48 translate-x-[70vw] transition-transform duration-700 ease-out group-hover:translate-x-0 group-focus-visible:translate-x-0 lg:block" />
                    ))}
                    <CarImage car={star} photo={b.items[0].images[0]} className="relative max-h-12 w-20 object-contain object-bottom md:max-h-none md:w-52" />
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
      <div className="mt-7 md:mt-24"><CarWall title="Or jump to your car" kinds={[{ slug, name, cars: wallOf(slug) }]} /></div>
    </>
  );
}
