"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { XIcon } from "lucide-react";
import { CarImage } from "@/components/car-image";
import { ProductGrid } from "@/components/product-card";
import { ProductRow } from "@/components/product-row";
import { ScreenOnly } from "@/components/screen-only";
import { brandsOf, carsOf, count, mixed, products, rupees, wallOf, type Product } from "@/lib/shop";

const PARTS: [string, string, (p: Product) => boolean][] = [
  ["screen", "Touch screen", (p) => p.kind === "screen" && p.parts.join() === "Touch screen"],
  ["meter", "Instrument cluster", (p) => p.parts.join() === "Instrument cluster"],
  ["ac", "AC panel", (p) => p.parts.join() === "AC panel"],
  ["combo", "Combo sets", (p) => p.parts.length > 1],
  ["ppf", "Interior PPF", (p) => p.kind === "ppf"],
];
const FIRST = 6;
const PPF = mixed(products.filter((p) => p.kind === "ppf")).slice(0, 12);
const COMBOS = mixed(products.filter((p) => p.parts.length > 1));
const CARS = wallOf("screen-guards").slice(0, 14); // starts with one car of every company

const chip = "flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border border-input bg-white px-3 text-sm font-medium aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-white";

/** The phone home screen: tap a product, a company and a car; what fits shows underneath. Until a company is picked there is more to browse. The choice lives in the address, so Back brings it back. */
export function Finder() {
  return <Suspense fallback={<View query="" />}><FromAddress /></Suspense>;
}

function FromAddress() {
  return <View query={useSearchParams().toString()} />;
}

function View({ query }: { query: string }) {
  const q = new URLSearchParams(query);
  const [part, , fits] = PARTS.find(([id]) => id === q.get("for")) ?? PARTS[0];
  const inPart = products.filter(fits);
  const brands = brandsOf(inPart).sort((a, b) => b.items.length - a.items.length);
  const brand = brands.find((b) => b.slug === q.get("company"));
  const cars = brand ? carsOf(brand.items) : [];
  const car = cars.find((c) => c.slug === q.get("car"));
  const items = (car ?? brand)?.items ?? mixed(inPart);
  const all = !!car || q.has("all");

  const pick = (next: Record<string, string | undefined>) => {
    const to = new URLSearchParams(Object.entries(next).filter((e): e is [string, string] => !!e[1]));
    window.history.replaceState(null, "", `?${to}`);
  };

  return (
    <>
    <section className="wrap" aria-label="Find your product">
      <Choice title="What do you need?">
        {PARTS.map(([id, name, test]) => (
          <Chip key={id} on={id === part} name={name} n={products.filter(test).length} onClick={() => pick({ for: id, company: brand?.slug, car: car?.slug })} />
        ))}
      </Choice>
      <Choice title="Car company">
        {brand
          ? <Chip on name={brand.name} clear onClick={() => pick({ for: part })} />
          : brands.map((b) => <Chip key={b.slug} name={b.name} n={b.items.length} onClick={() => pick({ for: part, company: b.slug })} />)}
      </Choice>
      {brand && (
        <Choice title="Your car">
          {car
            ? <Chip on name={car.name} clear onClick={() => pick({ for: part, company: brand.slug })} />
            : cars.map((c) => <Chip key={c.slug} name={c.name} onClick={() => pick({ for: part, company: brand.slug, car: c.slug })} />)}
        </Choice>
      )}

      {!brand && <ScreenOnly on="phone"><CarStrip /></ScreenOnly>}

      <p className="mt-6 mb-2.5 text-sm font-semibold" aria-live="polite">{count(items.length, "product")}</p>
      <ProductGrid items={all ? items : items.slice(0, FIRST)} />
      {!all && items.length > FIRST && (
        <button className={`${chip} mx-auto mt-5`} onClick={() => pick({ for: part, company: brand?.slug, all: "1" })}>Show all {items.length}</button>
      )}
    </section>
    {!brand && !all && (
      <ScreenOnly on="phone">
        {part !== "ppf" && <ProductRow title="Interior PPF kits" href="/interior-ppf/" more="See all" items={PPF} />}
        {part !== "combo" && <ProductRow title="One combo, every screen" items={COMBOS} />}
      </ScreenOnly>
    )}
    </>
  );
}

function CarStrip() {
  return (
    <nav aria-label="Browse by car" className="mt-6">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold">Browse by car</h2>
        <Link href="/screen-guards/" className="py-2 text-[0.8125rem] font-semibold underline underline-offset-4">See all</Link>
      </div>
      <ul className="no-bar -mx-3 mt-1 flex gap-2 overflow-x-auto px-3">
        {CARS.map((c) => (
          <li key={c.href} className="shrink-0">
            <Link href={c.href} className="flex h-30 w-30 flex-col rounded-lg bg-muted p-2">
              <span className="text-[0.6875rem] leading-tight text-muted-foreground">{c.brand}</span>
              <span className="truncate text-[0.8125rem] leading-tight font-semibold">{c.model}</span>
              <CarImage car={c.car} photo={c.photo} sizes="110px" className="my-auto max-h-12 w-full object-contain" />
              <span className="text-[0.6875rem] font-medium tabular-nums">From {rupees(c.from)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function Choice({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div role="group" aria-label={title} className="mt-4">
      <h2 className="mb-2 text-sm font-semibold">{title}</h2>
      <div className="flex flex-wrap gap-1.5">{children}</div>
    </div>
  );
}

function Chip({ name, n, on = false, clear, onClick }: { name: string; n?: number; on?: boolean; clear?: boolean; onClick: () => void }) {
  return (
    <button className={chip} aria-pressed={on} onClick={onClick}>
      {name}
      {n !== undefined && <span className={`tabular-nums ${on ? "text-white/65" : "text-muted-foreground"}`}>{n}</span>}
      {clear && <XIcon className="-mr-1 size-4" aria-label="Change" />}
    </button>
  );
}
