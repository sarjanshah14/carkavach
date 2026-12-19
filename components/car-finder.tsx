"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";

export type FinderKind = { slug: string; name: string; brands: { slug: string; name: string; cars: { slug: string; name: string }[] }[] };

export function CarFinder({ kinds }: { kinds: FinderKind[] }) {
  const router = useRouter();
  const [kind, setKind] = useState(kinds[0].slug);
  const [brand, setBrand] = useState("");
  const [car, setCar] = useState("");
  const brands = kinds.find((k) => k.slug === kind)!.brands;
  const cars = brands.find((b) => b.slug === brand)?.cars ?? [];
  const box = "w-full [&_select]:h-12 [&_select]:border-input [&_select]:bg-white [&_select]:pl-3.5 [&_select]:text-base [&_select]:text-foreground";

  return (
    <form
      className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto] lg:items-end"
      onSubmit={(e) => {
        e.preventDefault();
        router.push("/" + [kind, brand, car].filter(Boolean).join("/") + "/");
      }}
    >
      <label className="grid gap-1.5 text-sm font-medium">Product
        <NativeSelect id="f-kind" className={box} value={kind} onChange={(e) => { setKind(e.target.value); setBrand(""); setCar(""); }}>
          {kinds.map((k) => <NativeSelectOption key={k.slug} value={k.slug}>{k.name}</NativeSelectOption>)}
        </NativeSelect>
      </label>
      <label className="grid gap-1.5 text-sm font-medium">Company
        <NativeSelect id="f-brand" className={box} value={brand} onChange={(e) => { setBrand(e.target.value); setCar(""); }}>
          <NativeSelectOption value="">All companies</NativeSelectOption>
          {brands.map((b) => <NativeSelectOption key={b.slug} value={b.slug}>{b.name}</NativeSelectOption>)}
        </NativeSelect>
      </label>
      <label className="grid gap-1.5 text-sm font-medium">Car
        <NativeSelect id="f-car" className={box} value={car} disabled={!brand} onChange={(e) => setCar(e.target.value)}>
          <NativeSelectOption value="">{brand ? "All cars" : "Choose a company first"}</NativeSelectOption>
          {cars.map((c) => <NativeSelectOption key={c.slug} value={c.slug}>{c.name}</NativeSelectOption>)}
        </NativeSelect>
      </label>
      <button className="h-12 rounded-lg bg-primary px-8 font-semibold text-white hover:bg-[#8d1016]">Show products</button>
    </form>
  );
}
