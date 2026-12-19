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
    <Link href={hrefOf(p)} className="group flex h-full flex-col rounded-2xl">
      <div className="relative aspect-square overflow-hidden rounded-2xl bg-muted">
        {cabin ? (
          <>
            <Image src={`/products/${cabin}`} alt={titleOf(p)} width={1000} height={400} className="h-[58%] w-full object-cover object-[50%_80%] transition-transform duration-500 group-hover:scale-106" />
            <CarImage car={car} className="car-shadow absolute bottom-[7%] left-1/2 max-h-[52%] w-[84%] -translate-x-1/2 object-contain object-bottom transition-transform duration-500 ease-out group-hover:translate-x-[-56%]" />
          </>
        ) : (
          <Image src={`/thumbs/${p.images[0]}`} alt={titleOf(p)} width={520} height={520} className="size-full object-cover transition-transform duration-500 group-hover:scale-106" />
        )}
      </div>
      <h3 className="mt-3 leading-snug font-semibold underline-offset-4 group-hover:underline">{titleOf(p)}</h3>
      <p className="mt-1 text-sm text-muted-foreground">{[p.years, p.note || finishes.join(" or ")].filter(Boolean).join(" · ")}</p>
      <p className="mt-auto flex flex-wrap items-baseline gap-x-2 pt-2">
        <span className="text-xl font-bold tabular-nums">
          {p.variants.some((v) => v.price !== best.price) && <span className="text-sm font-medium">From </span>}
          {rupees(best.price)}
        </span>
        {saving > 0 && <span className="text-sm text-muted-foreground">{rupees(best.online!)} online</span>}
      </p>
      {saving > 0 && <p className="mt-0.5 text-sm font-semibold text-primary">Save {rupees(saving)}</p>}
    </Link>
  );
}

export function ProductGrid({ items }: { items: Product[] }) {
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4 xl:gap-x-6">
      {items.map((p) => <li key={p.slug} className="min-w-0"><ProductCard p={p} /></li>)}
    </ul>
  );
}
