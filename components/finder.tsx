"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { XIcon } from "lucide-react";
import { ProductGrid } from "@/components/product-card";
import { brandsOf, carsOf, count, products, type Product } from "@/lib/shop";

const PARTS: [string, string, (p: Product) => boolean][] = [
  ["screen", "Touch screen", (p) => p.kind === "screen" && p.parts.join() === "Touch screen"],
  ["meter", "Instrument cluster", (p) => p.parts.join() === "Instrument cluster"],
  ["ac", "AC panel", (p) => p.parts.join() === "AC panel"],
  ["combo", "Combo sets", (p) => p.parts.length > 1],
  ["ppf", "Interior PPF", (p) => p.kind === "ppf"],
];
const FIRST = 4;

const chip = "flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border border-input bg-white px-3 text-sm font-medium aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-white";

/** The phone home screen: tap a product, a company and a car; what fits shows underneath. The choice lives in the address, so Back brings it back. */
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
  // One product per company first, so the opening row isn't all one make.
  const items = (car ?? brand)?.items ?? [...brands.map((b) => b.items[0]), ...brands.flatMap((b) => b.items.slice(1))];
  const all = !!car || q.has("all");

  const pick = (next: Record<string, string | undefined>) => {
    const to = new URLSearchParams(Object.entries(next).filter((e): e is [string, string] => !!e[1]));
    window.history.replaceState(null, "", `?${to}`);
  };

  return (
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

      <p className="mt-6 mb-2.5 text-sm font-semibold" aria-live="polite">{count(items.length, "product")}</p>
      <ProductGrid items={all ? items : items.slice(0, FIRST)} />
      {!all && items.length > FIRST && (
        <button className={`${chip} mx-auto mt-5`} onClick={() => pick({ for: part, company: brand?.slug, all: "1" })}>Show all {items.length}</button>
      )}
    </section>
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
