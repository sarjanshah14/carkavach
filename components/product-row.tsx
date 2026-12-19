"use client";

import Link from "next/link";
import { ProductCard } from "@/components/product-card";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import type { Product } from "@/lib/shop";

export function ProductRow({ title, href, more, items }: { title: string; href?: string; more?: string; items: Product[] }) {
  const arrow = "static inset-auto my-0 hidden size-12 translate-none border-2 border-foreground bg-white md:inline-flex";
  return (
    <section className="wrap mt-24">
      <Carousel opts={{ align: "start", slidesToScroll: "auto" }} aria-label={title}>
        <div className="flex items-center gap-3">
          <h2 className="display mr-auto text-3xl md:text-5xl">{title}</h2>
          {href && <Link href={href} className="shrink-0 py-2 font-semibold underline decoration-2 underline-offset-4 md:mr-2">{more}</Link>}
          <CarouselPrevious className={arrow} />
          <CarouselNext className={arrow} />
        </div>
        <CarouselContent className="mt-5 -ml-4 md:-ml-6">
          {items.map((p) => (
            <CarouselItem key={p.slug} className="basis-[58%] pl-4 sm:basis-2/5 md:basis-1/3 md:pl-6 lg:basis-1/4">
              <ProductCard p={p} />
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>
    </section>
  );
}
