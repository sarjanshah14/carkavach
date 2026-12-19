"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious, type CarouselApi } from "@/components/ui/carousel";
import { rupees, titleOf, whatsapp, type Product } from "@/lib/shop";

function Options({ legend, name, values, value, allowed, onPick }: {
  legend: string; name: string; values: string[]; value: string; allowed: (v: string) => boolean; onPick: (v: string) => void;
}) {
  return (
    <fieldset className="mt-6">
      <legend className="font-semibold">{legend}</legend>
      <div className="mt-2.5 flex flex-wrap gap-2.5">
        {values.map((v) => (
          <label key={v} className="flex min-h-11 cursor-pointer items-center rounded-lg border border-input px-4 py-2 leading-snug hover:border-foreground has-checked:border-primary has-checked:bg-primary/5 has-checked:ring-1 has-checked:ring-primary has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary has-disabled:cursor-not-allowed has-disabled:border-border has-disabled:text-muted-foreground has-disabled:line-through">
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
    "Hi CarKavach, I want to order this:", `${title} (${p.years})`,
    p.note, v.fit && `Version: ${v.fit}`, v.finish && `Finish: ${v.finish}`, `Price: ${rupees(v.price)}`,
  ].filter(Boolean).join("\n"));
  const buy = "flex items-center justify-center rounded-lg bg-whatsapp font-semibold text-white hover:bg-[#0b6133]";

  const specs = [
    ["Fits", `${p.brand} ${p.model}, ${p.years}`], ["Covers", p.parts.join(", ")], ["Version", v.fit || p.size && `${p.size} screen`],
    ["Finish", v.finish], ["Car type", p.note],
  ].filter(([, text]) => text);

  return (
    <div className="wrap mt-4 grid gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-14">
      <div className="lg:sticky lg:top-6 lg:self-start">
        <Carousel setApi={setApi} aria-label={`Photos of ${title}`}>
          <CarouselContent className="-ml-0">
            {p.images.map((file, i) => (
              <CarouselItem key={file} className="pl-0">
                <Image src={`/products/${file}`} alt={`${title}, photo ${i + 1}`} width={1000} height={1000} priority={i === 0}
                  className="aspect-square w-full rounded-2xl border bg-muted object-contain" />
              </CarouselItem>
            ))}
            {!p.images.length && <CarouselItem className="pl-0"><div className="grid aspect-square place-items-center rounded-2xl bg-muted text-muted-foreground">Photo coming soon</div></CarouselItem>}
          </CarouselContent>
          {p.images.length > 1 && (
            <>
              <CarouselPrevious className="left-3 size-11 bg-white" />
              <CarouselNext className="right-3 size-11 bg-white" />
            </>
          )}
        </Carousel>
        {p.images.length > 1 && (
          <div className="no-bar mt-3 flex gap-3 overflow-x-auto p-0.5">
            {p.images.map((file, i) => (
              <button key={file} onClick={() => api?.scrollTo(i)} aria-label={`Show photo ${i + 1}`} aria-current={i === slide}
                className="size-20 shrink-0 overflow-hidden rounded-lg border aria-[current=true]:ring-2 aria-[current=true]:ring-primary">
                <Image src={`/products/${file}`} alt="" width={80} height={80} className="size-full bg-muted object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="pb-24 lg:pb-0">
        <h1 className="display text-[1.75rem] md:text-4xl">{title.replaceAll("-", "-\u2060")}</h1>
        <p className="mt-2 text-lg text-muted-foreground">For {p.years} models{p.note && `, ${p.note.toLowerCase()}`}</p>

        <div className="mt-5 border-y py-5" aria-live="polite">
          <p className="text-4xl font-bold tabular-nums">{rupees(v.price)}</p>
          {saving > 0 && <p className="mt-1 text-lg">{rupees(v.online!)} online. <span className="font-semibold text-primary">You save {rupees(saving)}</span></p>}
        </div>

        {fits.length > 0 && (
          <Options legend="Your car's version" name="fit" values={fits} value={v.fit} allowed={() => true}
            onPick={(f) => { const i = find(f, v.finish); pick(i < 0 ? p.variants.findIndex((x) => x.fit === f) : i); }} />
        )}
        {finishes.length > 0 && (
          <Options legend="Finish" name="finish" values={finishes} value={v.finish} allowed={(f) => find(v.fit, f) >= 0}
            onPick={(f) => pick(find(v.fit, f))} />
        )}

        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          <a href={order} target="_blank" rel="noopener" className={`${buy} h-13 px-6 text-lg`}>Order on WhatsApp</a>
          <a href={p.link} target="_blank" rel="noopener" className="flex h-13 items-center justify-center rounded-lg border border-foreground px-6 text-lg font-semibold hover:bg-muted">See online price</a>
        </div>
        <p className="mt-3 text-sm text-muted-foreground">
          The online price link opens this product on GearGuard.{v.online ? ` We last checked their price on ${new Date(p.checked + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}.` : ""}
        </p>

        <h2 className="mt-9 text-xl font-semibold">Product details</h2>
        <dl className="mt-3 divide-y border-y">
          {specs.map(([k, text]) => (
            <div key={k} className="grid grid-cols-[7rem_1fr] gap-4 py-3"><dt className="text-muted-foreground">{k}</dt><dd>{text}</dd></div>
          ))}
        </dl>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-20 flex items-center gap-4 border-t bg-white px-4 py-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] lg:hidden">
        <p className="text-2xl font-bold tabular-nums">{rupees(v.price)}</p>
        <a href={order} target="_blank" rel="noopener" className={`${buy} h-12 flex-1`}>Order on WhatsApp</a>
      </div>
    </div>
  );
}
