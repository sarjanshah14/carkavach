"use client";

import Link from "next/link";
import { ProductCard } from "@/components/product-card";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import type { Product } from "@/lib/shop";

export function ProductRow({ title, href, more, items }: { title: string; href?: string; more?: string; items: Product[] }) {
  const arrow = "static inset-auto my-0 hidden size-12 translate-none border bg-card dark:bg-card md:inline-flex";
  return (
    <section className="wrap mt-8 md:mt-24">
      <Carousel opts={{ align: "start", slidesToScroll: "auto" }} aria-label={title}>
        <div className="flex items-center gap-3">
          <h2 className="display mr-auto text-lg md:text-4xl">{title}</h2>
          {href && <Link href={href} className="shrink-0 py-2 text-[0.8125rem] font-semibold underline md:text-base underline-offset-4 md:mr-2">{more}</Link>}
          <CarouselPrevious className={arrow} />
          <CarouselNext className={arrow} />
        </div>
        <CarouselContent className="mt-2 -ml-2.5 md:mt-5 md:-ml-6">
          {items.map((p) => (
            <CarouselItem key={p.slug} className="basis-[42%] pl-2.5 sm:basis-[30%] md:basis-1/3 md:pl-6 lg:basis-1/4">
              <ProductCard p={p} />
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>
    </section>
  );
}
