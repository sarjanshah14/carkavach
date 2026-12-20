import Link from "next/link";
import { CarImage } from "@/components/car-image";
import { Crumbs } from "@/components/crumbs";
import { ProductGrid } from "@/components/product-card";
import { brandsOf, carOf, carsOf, count, KINDS, kindSlugs, lowest, rupees, starOf, type KindSlug } from "@/lib/shop";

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
  const tile = "group relative flex h-18 w-22 flex-col rounded-lg border border-transparent bg-muted px-1.5 pt-1.5 text-[0.6875rem] md:h-26 md:w-34 md:rounded-xl md:border-2 md:px-2.5 md:pt-2 md:text-sm font-semibold leading-tight hover:border-foreground/30 aria-[current=page]:border-foreground";

  return (
    <>
      <section className="studio under-header relative overflow-hidden">
        <Crumbs trail={[[KINDS[kind].name, `/${kind}/`], ...(chosen ? [[b.name, base] as [string, string]] : [])]} here={title} />
        <div className="wrap relative flex items-center justify-between gap-4 pb-3 md:min-h-[21rem] md:items-center md:pb-10">
          <h1 className="relative z-10 pt-1 md:pt-6">
            <span className="block text-xs font-medium text-muted-foreground md:text-xl">{KINDS[kind].name} for your {chosen && b.name}</span>
            <span className="display mt-0.5 block text-xl md:mt-2 md:max-w-[11ch] md:text-[min(5.6vw,5.2rem)]">{chosen ? title.replaceAll("-", "\u2060-\u2060") : title}</span>
          </h1>
          <div className={`relative w-32 shrink-0 ${picture?.soft ? "md:w-[36%]" : "md:w-[50%]"}`}>
            <div className="absolute inset-x-[6%] -bottom-1 h-[9%] rounded-[50%] bg-foreground/35 blur-sm md:blur-lg" aria-hidden="true" />
            <CarImage key={picture?.key} car={picture} alt={chosen ? `${b.name} ${title}` : ""} priority sizes="(min-width: 768px) 620px, 128px" className={`relative max-h-20 md:max-h-[20rem] w-full object-contain object-bottom ${picture?.faces === "right" ? "md:drive-in-right" : "md:drive-in-left"}`} />
          </div>
        </div>
      </section>

      <nav aria-label={`${b.name} cars`} className="wrap pt-3 md:pt-6">
        <ul className="no-bar -mx-3 flex gap-2 overflow-x-auto px-3 md:mx-0 md:flex-wrap md:px-0 *:shrink-0">
          <li><Link href={base} aria-current={chosen ? undefined : "page"} className={`${tile} justify-center md:text-base`}>All {b.name}</Link></li>
          {cars.map((c) => {
            const pic = carOf(c.items[0]);
            return (
              <li key={c.slug} className={c === chosen ? "max-md:order-first" : undefined}>
                <Link href={`${base}${c.slug}/`} aria-current={c === chosen ? "page" : undefined} className={tile}>
                  <span className="line-clamp-2">{c.name}</span>
                  <CarImage car={pic} photo={c.items[0].images[0]} sizes="140px" className="mt-auto mb-1 max-h-9 md:mb-1.5 md:max-h-14 w-full object-contain object-bottom transition-transform duration-300 group-hover:scale-110" />
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="wrap pt-4 md:pt-10">
        <p className="mb-3 text-xs text-muted-foreground md:mb-6 md:text-base">{count(items.length, "product")}. Match the year of your car before you order.</p>
        <ProductGrid items={items} />
        {cross && cross.length > 0 && (
          <Link href={`/${other}/${brand}/${car}/`} className="group mt-8 flex items-center justify-between gap-4 rounded-xl bg-foreground p-4 md:mt-16 md:rounded-3xl text-white md:p-10">
            <span className="text-sm font-semibold md:display md:text-4xl">{KINDS[other].name} for your {title}</span>
            <span className="shrink-0 rounded-lg bg-white px-3 py-2 text-[0.8125rem] font-semibold md:rounded-xl md:px-5 md:py-3 md:text-lg text-foreground">From {rupees(Math.min(...cross.map((p) => lowest(p).price)))}</span>
          </Link>
        )}
      </div>
    </>
  );
}
