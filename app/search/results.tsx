"use client";

import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { ProductGrid } from "@/components/product-card";
import { count, KINDS, kindSlugs, products, titleOf } from "@/lib/shop";

const plain = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "");
const index = products.map((p) => ({ p, text: plain([titleOf(p), p.years, p.parts.join(" "), p.kind === "ppf" ? "interior ppf kit" : "screen guard"].join(" ")) }));

export function Results() {
  const q = useSearchParams().get("q")?.trim() ?? "";
  const words = q.split(/\s+/).map(plain).filter(Boolean);
  const found = words.length ? index.filter(({ text }) => words.every((w) => text.includes(w))).map(({ p }) => p) : [];
  return (
    <>
      <section className="under-header bg-[#FFB400]">
        <h1 className="wrap display py-8 text-4xl md:py-12 md:text-7xl">{q ? `Results for “${q}”` : "Search for your car"}</h1>
      </section>
      <div className="wrap pt-6">
      {found.length > 0 ? (
        <><p className="mt-2 mb-7 text-muted-foreground">{count(found.length, "product")}</p><ProductGrid items={found} /></>
      ) : (
        <p className="mt-3 text-lg">
          {q ? "Nothing matched. Check the spelling, or browse " : "Type a car name above, or browse "}
          {kindSlugs.map((k, i) => <span key={k}>{i > 0 && " or "}<Link href={`/${k}/`} className="font-medium text-primary underline underline-offset-4">{KINDS[k].name.toLowerCase().replace("ppf", "PPF")}</Link></span>)}.
        </p>
      )}
      </div>
    </>
  );
}
