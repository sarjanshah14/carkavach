"use client";

import Link from "next/link";
import { ProductCard } from "@/components/product-card";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import type { Product } from "@/lib/shop";

export function ProductRow({ title, href, more, items }: { title: string; href?: string; more?: string; items: Product[] }) {
  const arrow = "static inset-auto my-0 hidden size-11 translate-none bg-white md:inline-flex";
  return (
    <section className="wrap mt-16">
      <Carousel opts={{ align: "start", slidesToScroll: "auto" }} aria-label={title}>
        <div className="flex items-center gap-3">
          <h2 className="display mr-auto text-2xl md:text-[1.75rem]">{title}</h2>
          {href && <Link href={href} className="shrink-0 py-2 font-medium text-primary underline-offset-4 hover:underline md:mr-2">{more}</Link>}
          <CarouselPrevious className={arrow} />
          <CarouselNext className={arrow} />
        </div>
        <CarouselContent className="mt-5 -ml-4 md:-ml-6">
          {items.map((p) => (
            <CarouselItem key={p.slug} className="basis-[46%] pl-4 sm:basis-1/3 md:basis-1/4 md:pl-6 lg:basis-1/5">
              <ProductCard p={p} />
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>
    </section>
  );
}
