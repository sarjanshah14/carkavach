"use client";

import { useState } from "react";
import Link from "next/link";
import { CarImage } from "@/components/car-image";
import { rupees, type Car } from "@/lib/shop";

export type WallCar = { car?: Car; photo: string; brand: string; brandSlug: string; model: string; href: string; from: number };
export type WallKind = { slug: string; name: string; cars: WallCar[] };

const pill = "shrink-0 cursor-pointer min-h-9 rounded-full border border-input px-3.5 text-[0.8125rem] font-medium md:min-h-11 md:px-5 md:text-base whitespace-nowrap hover:border-foreground aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-white";

/** Every car in the same studio light, filtered by product and company. */
export function CarWall({ kinds, title }: { kinds: WallKind[]; title: string }) {
  const [kind, setKind] = useState(kinds[0].slug);
  const [brand, setBrand] = useState("");
  const [all, setAll] = useState(false);
  const cars = kinds.find((k) => k.slug === kind)!.cars;
  const brands = [...new Map(cars.map((c) => [c.brandSlug, c.brand]))];
  const shown = cars.filter((c) => !brand || c.brandSlug === brand);
  const open = all || !!brand || shown.length <= 15;

  return (
    <section>
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-2.5 md:gap-y-5">
          <h2 className="display text-lg md:text-5xl">{title}</h2>
          {kinds.length > 1 && (
            <div className="flex gap-2" role="group" aria-label="Product">
              {kinds.map((k) => <button key={k.slug} className={pill} aria-pressed={k.slug === kind} onClick={() => { setKind(k.slug); setBrand(""); }}>{k.name}</button>)}
            </div>
          )}
        </div>
        <div className="no-bar -mx-3 mt-2.5 flex gap-2 overflow-x-auto px-3 md:mt-6 md:mx-0 md:flex-wrap md:px-0" role="group" aria-label="Car company">
          <button className={pill} aria-pressed={!brand} onClick={() => setBrand("")}>All companies</button>
          {brands.map(([slug, name]) => <button key={slug} className={pill} aria-pressed={brand === slug} onClick={() => setBrand(slug)}>{name}</button>)}
        </div>
      </div>
      <ul className="wrap mt-3 grid grid-cols-3 gap-2 md:mt-6 md:gap-4 lg:grid-cols-4 xl:grid-cols-5">
        {shown.map((c, i) => (
          <li key={c.href} className={open ? "" : i >= 15 ? "hidden" : ""}>
            <Link href={c.href} className="group relative flex aspect-[1/1.1] flex-col overflow-hidden rounded-lg bg-muted p-2 md:rounded-2xl md:aspect-[1.08] md:p-5">
              <span className="text-[0.625rem] leading-tight text-muted-foreground md:text-sm">{c.brand}</span>
              <span className={`line-clamp-2 text-xs leading-tight font-semibold md:font-bold md:tracking-tight ${c.model.length > 12 ? "md:text-base" : "md:text-xl"}`}>{c.model}</span>
              <CarImage car={c.car} photo={c.photo} className={`absolute bottom-[21%] left-1/2 max-h-[42%] md:bottom-[19%] md:max-h-[46%] w-[86%] -translate-x-1/2 object-contain object-bottom transition-transform duration-500 ease-out group-hover:scale-106 ${c.car?.faces === "right" ? "group-hover:translate-x-[-44%]" : "group-hover:translate-x-[-56%]"}`} />
              <span className="mt-auto text-[0.6875rem] font-medium tabular-nums md:text-base">From {rupees(c.from)}</span>
            </Link>
          </li>
        ))}
      </ul>
      {!open && <div className="wrap mt-4 text-center md:mt-8"><button className={`${pill}`} aria-pressed={false} onClick={() => setAll(true)}>Show all {shown.length} cars</button></div>}
    </section>
  );
}
