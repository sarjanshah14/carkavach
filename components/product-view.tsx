"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious, type CarouselApi } from "@/components/ui/carousel";
import { CarImage } from "@/components/car-image";
import { carOf, rupees, titleOf, whatsapp, type Product } from "@/lib/shop";

function Options({ legend, name, values, value, allowed, onPick }: {
  legend: string; name: string; values: string[]; value: string; allowed: (v: string) => boolean; onPick: (v: string) => void;
}) {
  return (
    <fieldset className="mt-4 md:mt-6">
      <legend className="text-[0.8125rem] font-semibold md:text-base">{legend}</legend>
      <div className="mt-1.5 flex flex-wrap gap-2 md:mt-2.5 md:gap-2.5">
        {values.map((v) => (
          <label key={v} className="flex min-h-10 cursor-pointer items-center rounded-lg border border-input px-3 py-1.5 text-[0.8125rem] font-medium md:min-h-12 md:rounded-xl md:px-4 md:py-2 md:text-base leading-snug hover:border-foreground has-checked:border-foreground has-checked:bg-foreground has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary has-disabled:cursor-not-allowed has-disabled:border-border has-disabled:text-muted-foreground has-disabled:line-through">
            <input type="radio" name={name} className="sr-only" checked={v === value} disabled={!allowed(v)} onChange={() => onPick(v)} />
            {v}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function ProductView({ p }: { p: Product }) {
  const [picked, setPicked] = useState(0);
  const [api, setApi] = useState<CarouselApi>();
  const [slide, setSlide] = useState(0);
  const v = p.variants[picked];
  const title = titleOf(p);
  const car = carOf(p);

  useEffect(() => {
    if (!api) return;
    const sync = () => setSlide(api.selectedScrollSnap());
    api.on("select", sync);
    return () => { api.off("select", sync); };
  }, [api]);

  const pick = (i: number) => {
    setPicked(i);
    const image = p.variants[i].image;
    if (image && p.images.includes(image)) api?.scrollTo(p.images.indexOf(image));
  };
  const find = (fit: string, finish: string) => p.variants.findIndex((x) => x.fit === fit && x.finish === finish);
  const fits = [...new Set(p.variants.map((x) => x.fit))].filter(Boolean);
  const finishes = [...new Set(p.variants.map((x) => x.finish))].filter(Boolean);
  const saving = v.online ? v.online - v.price : 0;

  const order = whatsapp([
    "Hi CarKavach, I want to order this:", p.years ? `${title} (${p.years})` : title,
    p.note, v.fit && `Version: ${v.fit}`, v.finish && `Finish: ${v.finish}`, `Price: ${rupees(v.price)}`,
  ].filter(Boolean).join("\n"));
  const buy = "flex items-center justify-center rounded-xl bg-whatsapp font-semibold text-white hover:bg-[#0b6133]";

  const specs = [
    ["Fits", [`${p.brand} ${p.model}`, p.years].filter(Boolean).join(", ")], ["Covers", p.parts.join(", ")], ["Version", v.fit || p.size && `${p.size} screen`],
    ["Finish", v.finish], ["Car type", p.note],
  ].filter(([, text]) => text);

  return (
    <div className="wrap mt-1.5 grid gap-2.5 md:mt-4 md:gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-14">
      <div className="lg:sticky lg:top-6 lg:self-start">
        <Carousel setApi={setApi} aria-label={`Photos of ${title}`} className="relative">
          <CarouselContent className="-ml-0">
            {/* "-list" photos are small originals from the price list: never stretch them */}
            {p.images.map((file, i) => (
              <CarouselItem key={file} className="pl-0">
                <Image src={`/products/${file}`} alt={`${title}, photo ${i + 1}`} width={1000} height={1000} priority={i === 0}
                  className={`aspect-[6/5] w-full rounded-lg bg-white md:aspect-square md:rounded-3xl ${file.includes("-list") ? "object-scale-down" : "object-contain"}`} />
              </CarouselItem>
            ))}
            {!p.images.length && <CarouselItem className="pl-0"><div className="grid aspect-[6/5] place-items-center rounded-lg bg-muted text-muted-foreground">Photo coming soon</div></CarouselItem>}
          </CarouselContent>
          {p.images.length > 1 && (
            <>
              <CarouselPrevious className="left-3 hidden size-12 border bg-white md:inline-flex" />
              <CarouselNext className="right-3 hidden size-12 border bg-white md:inline-flex" />
              <span className="absolute right-2 bottom-2 rounded-full bg-foreground/75 px-2 py-0.5 text-[0.6875rem] font-medium text-white tabular-nums md:hidden">{slide + 1}/{p.images.length}</span>
            </>
          )}
        </Carousel>
        {p.images.length > 1 && (
          <div className="no-bar mt-1.5 flex gap-1.5 md:mt-3 md:gap-3 overflow-x-auto p-0.5">
            {p.images.map((file, i) => (
              <button key={file} onClick={() => api?.scrollTo(i)} aria-label={`Show photo ${i + 1}`} aria-current={i === slide}
                className="size-13 shrink-0 overflow-hidden rounded-md border-2 md:size-20 md:rounded-xl border-transparent aria-[current=true]:border-foreground">
                <Image src={`/products/${file}`} alt="" width={80} height={80} className="size-full bg-muted object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      <div>
        <CarImage car={car} className={`relative z-10 mx-auto -mb-3 max-h-40 w-[62%] max-sm:hidden object-contain object-bottom ${car?.faces === "right" ? "drive-in-right" : "drive-in-left"}`} />
        <div className="rounded-lg bg-white p-3.5 md:rounded-3xl md:p-9 md:pt-11">
        <h1 className="text-base leading-snug font-semibold md:display md:text-4xl">{title.replaceAll("-", "-\u2060")}</h1>
        <p className="mt-0.5 text-xs text-muted-foreground md:mt-2 md:text-lg">{[p.years && `For ${p.years} models`, p.note].filter(Boolean).join(", ")}</p>

        <div className="mt-2.5 border-y py-2.5 max-md:flex max-md:flex-wrap max-md:items-baseline max-md:gap-x-3 md:mt-5 md:py-5" aria-live="polite">
          <p className="text-2xl font-bold tabular-nums md:display md:text-5xl">{rupees(v.price)}</p>
          {saving > 0 && <p className="flex flex-wrap items-center gap-x-2 text-[0.8125rem] md:mt-3 md:gap-x-3 md:text-lg">{rupees(v.online!)} online <span className="font-bold text-primary">You save {rupees(saving)}</span></p>}
        </div>

        {fits.length > 0 && (
          <Options legend="Your car's version" name="fit" values={fits} value={v.fit} allowed={() => true}
            onPick={(f) => { const i = find(f, v.finish); pick(i < 0 ? p.variants.findIndex((x) => x.fit === f) : i); }} />
        )}
        {finishes.length > 0 && (
          <Options legend="Finish" name="finish" values={finishes} value={v.finish} allowed={(f) => find(v.fit, f) >= 0}
            onPick={(f) => pick(find(v.fit, f))} />
        )}

        <div className="mt-4 grid gap-3 lg:mt-8 lg:grid-cols-2">
          <a href={order} target="_blank" rel="noopener" className={`${buy} h-14 px-6 text-lg max-lg:hidden`}>Order on WhatsApp</a>
          <a href={p.link} target="_blank" rel="noopener" className="flex h-11 items-center justify-center rounded-lg border border-foreground px-6 font-semibold md:h-14 md:rounded-xl md:text-lg hover:bg-muted">See online price</a>
        </div>
        <p className="mt-2 text-[0.6875rem] text-muted-foreground md:mt-3 md:text-sm">
          The online price link opens this product on GearGuard.{v.online ? ` We last checked their price on ${new Date(p.checked + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}.` : ""}
        </p>

        <h2 className="mt-5 text-sm font-semibold md:mt-9 md:text-xl">Product details</h2>
        <dl className="mt-1.5 divide-y border-y text-[0.8125rem] md:mt-3 md:text-base">
          {specs.map(([k, text]) => (
            <div key={k} className="grid grid-cols-[5.5rem_1fr] gap-3 py-2 md:grid-cols-[7rem_1fr] md:gap-4 md:py-3"><dt className="text-muted-foreground">{k}</dt><dd>{text}</dd></div>
          ))}
        </dl>
        </div>
      </div>

      <div data-buy-bar className="fixed inset-x-0 bottom-0 z-20 flex items-center gap-4 border-t bg-white px-3 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] lg:hidden">
        <p className="text-xl font-bold tabular-nums">{rupees(v.price)}</p>
        <a href={order} target="_blank" rel="noopener" className={`${buy} h-11 flex-1 rounded-lg text-sm`}>Order on WhatsApp</a>
      </div>
    </div>
  );
}
