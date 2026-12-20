import Image from "next/image";
import Link from "next/link";
import { CarImage } from "@/components/car-image";
import { carOf, hrefOf, lowest, rupees, titleOf, type Product } from "@/lib/shop";

export function ProductCard({ p }: { p: Product }) {
  const best = lowest(p);
  const car = carOf(p);
  const finishes = [...new Set(p.variants.map((v) => v.finish).filter(Boolean))];
  const saving = best.online ? best.online - best.price : 0;
  const cabin = p.images.find((f) => f.includes("--cabin"));
  return (
    <Link href={hrefOf(p)} className="group flex h-full flex-col rounded-lg md:rounded-2xl">
      <div className="relative aspect-square overflow-hidden rounded-lg bg-muted md:rounded-2xl">
        {cabin ? (
          <>
            <Image src={`/products/${cabin}`} alt={titleOf(p)} width={1000} height={400} className="h-[58%] w-full object-cover object-[50%_80%] transition-transform duration-500 group-hover:scale-106" />
            <CarImage car={car} className="car-shadow absolute bottom-[7%] left-1/2 max-h-[52%] w-[84%] -translate-x-1/2 object-contain object-bottom transition-transform duration-500 ease-out group-hover:translate-x-[-56%]" />
          </>
        ) : (
          <Image src={`/thumbs/${p.images[0]}`} alt={titleOf(p)} width={520} height={520} className="size-full object-cover transition-transform duration-500 group-hover:scale-106" />
        )}
      </div>
      <h3 className="mt-2 line-clamp-2 text-[0.8125rem] leading-snug font-medium md:mt-3 md:text-base md:font-semibold underline-offset-4 group-hover:underline">{titleOf(p)}</h3>
      <p className="mt-0.5 text-[0.6875rem] text-muted-foreground md:mt-1 md:text-sm">{[p.years, p.note || finishes.join(" or ")].filter(Boolean).join(" · ")}</p>
      <p className="mt-auto flex flex-wrap items-baseline gap-x-1.5 pt-1 md:gap-x-2 md:pt-2">
        <span className="text-base font-bold tabular-nums md:text-xl">
          {p.variants.some((v) => v.price !== best.price) && <span className="text-[0.6875rem] font-medium md:text-sm">From </span>}
          {rupees(best.price)}
        </span>
        {saving > 0 && <span className="text-[0.6875rem] text-muted-foreground md:text-sm">{rupees(best.online!)} online</span>}
      </p>
      {saving > 0 && <p className="text-[0.6875rem] font-semibold text-primary md:mt-0.5 md:text-sm">Save {rupees(saving)}</p>}
    </Link>
  );
}

export function ProductGrid({ items }: { items: Product[] }) {
  return (
    <ul className="grid grid-cols-2 gap-x-2.5 gap-y-5 md:gap-x-4 md:gap-y-10 md:grid-cols-3 lg:grid-cols-4 xl:gap-x-6">
      {items.map((p) => <li key={p.slug} className="min-w-0"><ProductCard p={p} /></li>)}
    </ul>
  );
}
