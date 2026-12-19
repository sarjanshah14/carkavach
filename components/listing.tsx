import Link from "next/link";
import { CarImage } from "@/components/car-image";
import { Crumbs } from "@/components/crumbs";
import { ProductGrid } from "@/components/product-card";
import { brandsOf, carOf, carsOf, count, FIELD, KINDS, kindSlugs, lowest, rupees, starOf, type KindSlug } from "@/lib/shop";

/** Products of one car company, with the car line-up as the filter. */
export function Listing({ kind, brand, car }: { kind: KindSlug; brand: string; car?: string }) {
  const b = brandsOf(KINDS[kind].kind).find((x) => x.slug === brand)!;
  const cars = carsOf(b.items);
  const chosen = cars.find((c) => c.slug === car);
  const items = [...(chosen ?? b).items].sort((x, y) => y.years.localeCompare(x.years) || x.name.localeCompare(y.name));
  const base = `/${kind}/${brand}/`;
  const picture = chosen ? carOf(chosen.items[0]) : starOf(b.items);
  const title = chosen?.name ?? b.name;
  const other = kindSlugs.find((k) => k !== kind)!;
  const cross = chosen && brandsOf(KINDS[other].kind).find((x) => x.slug === brand)?.items.filter((p) => p.modelSlug === car);
  const tile = "group relative flex h-28 w-36 flex-col rounded-xl border-2 border-transparent px-2.5 pt-1.5 text-sm font-bold leading-tight hover:border-foreground/40 aria-[current=page]:border-foreground";

  return (
    <>
      <section className="under-header relative overflow-hidden" style={{ backgroundColor: picture?.field ?? FIELD }}>
        <Crumbs trail={[[KINDS[kind].name, `/${kind}/`], ...(chosen ? [[b.name, base] as [string, string]] : [])]} here={title} />
        <div className="wrap relative pb-8 md:flex md:min-h-[24rem] md:items-center md:pb-12">
          <h1 className="relative z-10 pt-6">
            <span className="block text-lg font-semibold md:text-2xl">{KINDS[kind].name} for your {chosen && b.name}</span>
            <span className="display mt-2 block max-w-[9ch] text-[3.2rem] md:text-[min(7.5vw,7.5rem)]">{chosen ? title.replaceAll("-", "\u2060-\u2060") : title}</span>
          </h1>
          <div className="relative mx-auto mt-4 w-[88%] md:ml-auto md:mr-0 md:w-[50%]">
            <div className="absolute inset-x-[6%] -bottom-1 h-[9%] rounded-[50%] bg-foreground/45 blur-xl" aria-hidden="true" />
            <CarImage key={picture?.key} car={picture} alt={chosen ? `${b.name} ${title}` : ""} priority className={`relative max-h-[22rem] w-full object-contain object-bottom ${picture?.faces === "right" ? "drive-in-right" : "drive-in-left"}`} />
          </div>
        </div>
      </section>

      <nav aria-label={`${b.name} cars`} className="wrap pt-6">
        <ul className="no-bar -mx-4 flex gap-2 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:px-0 *:shrink-0">
          <li><Link href={base} aria-current={chosen ? undefined : "page"} className={`${tile} justify-center bg-muted text-lg`}>All {b.name}</Link></li>
          {cars.map((c) => {
            const pic = carOf(c.items[0]);
            return (
              <li key={c.slug} className={c === chosen ? "max-md:order-first" : undefined}>
                <Link href={`${base}${c.slug}/`} aria-current={c === chosen ? "page" : undefined} className={tile} style={{ backgroundColor: pic?.field }}>
                  <span className="line-clamp-2">{c.name}</span>
                  <CarImage car={pic} small className="mt-auto mb-1.5 max-h-14 w-full object-contain object-bottom transition-transform duration-300 group-hover:scale-110" />
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="wrap pt-10">
        <p className="mb-6 text-lg font-medium">{count(items.length, "product")}. Match the year of your car before you order.</p>
        <ProductGrid items={items} />
        {cross && cross.length > 0 && (
          <Link href={`/${other}/${brand}/${car}/`} className="group mt-16 flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-foreground p-6 text-white md:p-10">
            <span className="display text-3xl md:text-5xl">{KINDS[other].name} for your {title}</span>
            <span className="rounded-2xl bg-white px-5 py-3 text-xl font-bold text-foreground transition-transform group-hover:-translate-y-1">From {rupees(Math.min(...cross.map((p) => lowest(p).price)))}</span>
          </Link>
        )}
      </div>
    </>
  );
}
