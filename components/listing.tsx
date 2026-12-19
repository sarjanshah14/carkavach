import Link from "next/link";
import { Crumbs } from "@/components/crumbs";
import { Photo, ProductGrid } from "@/components/product-card";
import { brandsOf, carsOf, count, KINDS, type KindSlug } from "@/lib/shop";

/** Products of one car company, with the car list as the filter. */
export function Listing({ kind, brand, car }: { kind: KindSlug; brand: string; car?: string }) {
  const b = brandsOf(KINDS[kind].kind).find((x) => x.slug === brand)!;
  const cars = carsOf(b.items);
  const chosen = cars.find((c) => c.slug === car);
  const items = [...(chosen ?? b).items].sort((x, y) => y.years.localeCompare(x.years) || x.name.localeCompare(y.name));
  const base = `/${kind}/${brand}/`;
  const link = "flex shrink-0 items-center gap-3 rounded-lg border py-2 pr-4 pl-2 whitespace-nowrap hover:border-foreground aria-[current=page]:border-primary aria-[current=page]:bg-primary aria-[current=page]:text-white lg:border-transparent lg:hover:border-transparent lg:hover:bg-muted lg:aria-[current=page]:hover:bg-primary";

  return (
    <>
      <Crumbs trail={[[KINDS[kind].name, `/${kind}/`], ...(chosen ? [[b.name, base] as [string, string]] : [])]} here={chosen?.name ?? b.name} />
      <div className="wrap mt-4 lg:grid lg:grid-cols-[250px_minmax(0,1fr)] lg:gap-10">
        <nav aria-label={`${b.name} cars`} className="lg:row-span-2">
          <h2 className="font-semibold lg:pt-3">Pick your {b.name}</h2>
          <ul className="no-bar -mx-4 mt-3 flex *:shrink-0 gap-2.5 overflow-x-auto px-4 pb-1 lg:mx-0 lg:flex-col lg:gap-0.5 lg:px-0">
            <li><Link href={base} scroll={false} aria-current={chosen ? undefined : "page"} className={`${link} pl-4 lg:pl-3`}><span className="leading-10">All cars</span></Link></li>
            {cars.map((c) => (
              <li key={c.slug} className={c === chosen ? "max-lg:order-first" : undefined}>
                <Link href={`${base}${c.slug}/`} scroll={false} aria-current={c === chosen ? "page" : undefined} className={link}>
                  <Photo file={c.items[0].images[0]} alt="" className="size-10 rounded-md object-bottom" />
                  <span className="lg:flex-1">{c.name}</span>
                  <span className="hidden text-sm opacity-70 lg:inline">{c.items.length}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="mt-7 lg:mt-0">
          <h1 className="display text-[1.75rem] md:text-4xl">{b.name} {chosen?.name} {KINDS[kind].name.replace("Screen", "screen").replace("Interior", "interior")}</h1>
          <p className="mt-2 text-muted-foreground">{count(items.length, "product")}. Match the year of your car before you order.</p>
          <div className="mt-7"><ProductGrid items={items} /></div>
        </div>
      </div>
    </>
  );
}
