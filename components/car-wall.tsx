"use client";

import { useState } from "react";
import Link from "next/link";
import { CarImage } from "@/components/car-image";
import { rupees, type Car } from "@/lib/shop";

export type WallCar = { car?: Car; brand: string; brandSlug: string; model: string; href: string; from: number };
export type WallKind = { slug: string; name: string; cars: WallCar[] };

const pill = "shrink-0 cursor-pointer rounded-full border-2 border-foreground px-5 py-2 font-semibold whitespace-nowrap hover:bg-muted aria-pressed:bg-foreground aria-pressed:text-white";

/** Every car as a colour tile, filtered by product and company. */
export function CarWall({ kinds, title }: { kinds: WallKind[]; title: string }) {
  const [kind, setKind] = useState(kinds[0].slug);
  const [brand, setBrand] = useState("");
  const [all, setAll] = useState(false);
  const cars = kinds.find((k) => k.slug === kind)!.cars;
  const brands = [...new Map(cars.map((c) => [c.brandSlug, c.brand]))];
  const shown = cars.filter((c) => !brand || c.brandSlug === brand);
  const open = all || !!brand || shown.length <= 18;

  return (
    <section>
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
          <h2 className="display text-4xl md:text-6xl">{title}</h2>
          {kinds.length > 1 && (
            <div className="flex gap-2" role="group" aria-label="Product">
              {kinds.map((k) => <button key={k.slug} className={pill} aria-pressed={k.slug === kind} onClick={() => { setKind(k.slug); setBrand(""); }}>{k.name}</button>)}
            </div>
          )}
        </div>
        <div className="no-bar -mx-4 mt-6 flex gap-2 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:px-0" role="group" aria-label="Car company">
          <button className={pill} aria-pressed={!brand} onClick={() => setBrand("")}>All companies</button>
          {brands.map(([slug, name]) => <button key={slug} className={pill} aria-pressed={brand === slug} onClick={() => setBrand(slug)}>{name}</button>)}
        </div>
      </div>
      <ul className="mt-8 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6">
        {shown.map((c, i) => (
          <li key={c.href} className={open ? "" : i >= 18 ? "hidden" : i >= 10 ? "max-sm:hidden" : ""}>
            <Link href={c.href} className="group relative flex aspect-square flex-col overflow-hidden p-4 outline-offset-[-4px] md:p-5" style={{ backgroundColor: c.car?.field }}>
              <span className="text-sm font-semibold">{c.brand}</span>
              <span className={`display ${c.model.length > 12 ? "text-base md:text-lg" : "text-xl md:text-2xl"}`}>{c.model}</span>
              <CarImage car={c.car} small alt="" className={`absolute bottom-[21%] left-1/2 max-h-[50%] w-[86%] -translate-x-1/2 object-contain object-bottom transition-transform duration-500 ease-out group-hover:scale-112 ${c.car?.faces === "right" ? "group-hover:translate-x-[-44%]" : "group-hover:translate-x-[-56%]"}`} />
              <span className="mt-auto font-bold tabular-nums">From {rupees(c.from)}</span>
            </Link>
          </li>
        ))}
      </ul>
      {!open && <div className="wrap mt-8 text-center"><button className={`${pill} text-lg`} aria-pressed={false} onClick={() => setAll(true)}>Show all {shown.length} cars</button></div>}
    </section>
  );
}
