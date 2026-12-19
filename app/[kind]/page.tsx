import type { Metadata } from "next";
import Link from "next/link";
import { CarImage } from "@/components/car-image";
import { CarWall } from "@/components/car-wall";
import { Crumbs } from "@/components/crumbs";
import { brandsOf, carOf, carsOf, count, FIELD, KINDS, kindSlugs, lowest, rupees, starOf, wallOf, type KindSlug } from "@/lib/shop";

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
      <section className="under-header" style={{ backgroundColor: kind === "screen" ? "#5CC8F5" : FIELD }}>
        <Crumbs trail={[]} here={name} />
        <div className="wrap pt-6 pb-10 md:pb-14">
          <h1 className="display text-[2.6rem] md:text-8xl">{name}</h1>
          <p className="mt-3 text-xl font-semibold md:text-2xl">Choose your car company</p>
        </div>
      </section>
      <ul>
        {brandsOf(kind).map((b) => {
          const cars = carsOf(b.items);
          const star = starOf(b.items);
          const others = cars.map((c) => carOf(c.items[0])).filter((c) => c && c.key !== star?.key).slice(0, 3);
          return (
            <li key={b.slug} className="border-b-2 border-foreground">
              <Link href={`/${slug}/${b.slug}/`} className="group relative block overflow-hidden outline-offset-[-6px]">
                <span className="absolute inset-0 origin-left scale-x-0 transition-transform duration-500 ease-out group-hover:scale-x-100 group-focus-visible:scale-x-100" style={{ backgroundColor: star?.field }} />
                <span className="wrap relative flex min-h-32 items-center justify-between gap-6 md:min-h-44">
                  <span className="relative z-10 py-5">
                    <span className="display block text-[2rem] md:text-7xl">{b.name}</span>
                    <span className="mt-2 block font-medium">{count(cars.length, "car")}, from {rupees(Math.min(...b.items.map((p) => lowest(p).price)))}</span>
                  </span>
                  <span className="flex shrink-0 items-end self-end pb-4">
                    {others.map((c) => (
                      <CarImage key={c!.key} car={c} small className="-mr-8 hidden w-48 translate-x-[70vw] transition-transform duration-700 ease-out group-hover:translate-x-0 group-focus-visible:translate-x-0 lg:block" />
                    ))}
                    <CarImage car={star} small className="relative w-32 md:w-52" />
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
      <div className="mt-24"><CarWall title="Or jump to your car" kinds={[{ slug, name, cars: wallOf(slug) }]} /></div>
    </>
  );
}
