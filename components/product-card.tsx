import Image from "next/image";
import Link from "next/link";
import { hrefOf, lowest, rupees, titleOf, type Product } from "@/lib/shop";

export function Photo({ file, alt, className = "" }: { file?: string | null; alt: string; className?: string }) {
  if (!file) return <div className={`grid place-items-center bg-muted p-4 text-center text-sm text-muted-foreground ${className}`}>Photo coming soon</div>;
  return <Image src={`/thumbs/${file}`} alt={alt} width={520} height={520} className={`bg-muted object-cover ${className}`} />;
}

export function ProductCard({ p }: { p: Product }) {
  const best = lowest(p);
  const finishes = [...new Set(p.variants.map((v) => v.finish).filter(Boolean))];
  const saving = best.online ? best.online - best.price : 0;
  return (
    <Link href={hrefOf(p)} className="group flex h-full flex-col rounded-xl">
      <Photo file={p.images[0]} alt={titleOf(p)}
        className="aspect-square w-full rounded-xl border transition-[border-color] duration-200 group-hover:border-foreground" />
      <h3 className="mt-3 leading-snug font-semibold underline-offset-4 group-hover:underline">{titleOf(p)}</h3>
      <p className="mt-1 text-sm text-muted-foreground">{[p.years, p.note || finishes.join(" or ")].filter(Boolean).join(" · ")}</p>
      <p className="mt-auto pt-2 text-xl font-bold tabular-nums">
        {p.variants.some((v) => v.price !== best.price) && <span className="text-sm font-medium">From </span>}
        {rupees(best.price)}
      </p>
      {saving > 0 && (
        <p className="text-sm text-muted-foreground">{rupees(best.online!)} online. <span className="font-semibold text-primary">Save {rupees(saving)}</span></p>
      )}
    </Link>
  );
}

export function ProductGrid({ items }: { items: Product[] }) {
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-3 xl:grid-cols-4 xl:gap-x-6">
      {items.map((p) => <li key={p.slug} className="min-w-0"><ProductCard p={p} /></li>)}
    </ul>
  );
}
