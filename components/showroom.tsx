"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PauseIcon, PlayIcon } from "lucide-react";
import { CarImage } from "@/components/car-image";
import { rupees, type Car } from "@/lib/shop";

export type ShowroomCar = { car: Car; brand: string; model: string; offers: { name: string; href: string; price: number }[] };

/** Full-screen car picker: the chosen car drives in over its own name. */
export function Showroom({ cars }: { cars: ShowroomCar[] }) {
  const [{ now, before }, setShow] = useState<{ now: number; before: number | null }>({ now: 0, before: null });
  const [playing, setPlaying] = useState(true);
  const go = (next: number) => setShow((s) => (s.now === next ? s : { now: next, before: s.now }));

  useEffect(() => {
    if (!playing || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => { if (!document.hidden && scrollY < innerHeight / 2) setShow((s) => ({ now: (s.now + 1) % cars.length, before: s.now })); }, 4800);
    return () => clearInterval(t);
  }, [playing, cars.length]);

  const { car, brand, model, offers } = cars[now];
  const leaving = before === null ? null : cars[before].car;
  // Fits the name to the screen: one line on desktop, one word per line on phones.
  const fit = (chars: number) => `min(${(116 / Math.max(chars, 4)).toFixed(1)}vw, 25vw, 27svh)`;
  const size = { "--one": fit(model.length), "--word": fit(Math.max(...model.split(" ").map((w) => w.length))) } as React.CSSProperties;

  return (
    <section className="under-header relative flex min-h-[min(100svh,60rem)] flex-col overflow-hidden transition-colors duration-700" style={{ backgroundColor: car.field }}>
      <div className="relative flex flex-1 flex-col items-center justify-center pt-4">
        <h1 className="w-full text-center">
          <span className="block px-4 text-lg font-semibold text-balance md:text-2xl">Screen guards and interior PPF, cut for your {brand} </span>
          <span className="mt-3 block overflow-hidden pb-[0.12em] md:mt-5">
            <span key={car.key} className="giant name-up inline-block text-(length:--word) max-md:whitespace-normal md:text-(length:--one)" style={size}>{model}</span>
          </span>
        </h1>
        <div className="relative -mt-[7vw] aspect-[15/8] w-[94vw] max-w-[min(58rem,88svh)] md:-mt-[5vw] md:w-[60vw]">
          <div className="absolute inset-x-[6%] -bottom-1 h-[9%] rounded-[50%] bg-foreground/45 blur-xl" aria-hidden="true" />
          {leaving && <CarImage key={`out-${leaving.key}-${now}`} car={leaving} className={`absolute inset-0 size-full object-contain object-bottom ${leaving.faces === "right" ? "drive-out-right" : "drive-out-left"}`} />}
          <CarImage key={car.key} car={car} alt={`${brand} ${model}`} priority={before === null}
            className={`absolute inset-0 size-full object-contain object-bottom ${before === null ? "" : car.faces === "right" ? "drive-in-right" : "drive-in-left"}`} />
        </div>
      </div>

      <div className="wrap relative mt-6 flex flex-col gap-5 pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div className={`grid gap-3 ${offers.length > 1 ? "grid-cols-2" : ""} sm:flex`}>
          {offers.map((o, i) => (
            <Link key={o.href} href={o.href} className={`rounded-2xl border-2 border-foreground px-5 py-3 transition-transform hover:-translate-y-1 ${i ? "bg-white" : "bg-foreground text-white"}`}>
              <span className="block text-sm font-semibold md:text-base">{o.name}</span>
              <span className="display block pt-1 text-2xl tabular-nums md:text-3xl">{rupees(o.price)}</span>
            </Link>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <ul className="no-bar -mx-4 flex gap-1 overflow-x-auto px-4 lg:mx-0 lg:px-0">
            {cars.map((c, i) => (
              <li key={c.car.key} className="shrink-0">
                <button onClick={() => { setPlaying(false); go(i); }} aria-label={`Show ${c.brand} ${c.model}`} aria-pressed={i === now}
                  className="grid h-16 w-22 place-items-center rounded-xl border-2 border-transparent px-1.5 hover:bg-white/40 aria-pressed:border-foreground aria-pressed:bg-white/70">
                  <CarImage car={c.car} small className="max-h-12 w-full object-contain" />
                </button>
              </li>
            ))}
          </ul>
          <button onClick={() => setPlaying(!playing)} aria-label={playing ? "Pause the cars" : "Play the cars"} className="grid size-11 shrink-0 place-items-center rounded-full hover:bg-white/40">
            {playing ? <PauseIcon className="size-5" /> : <PlayIcon className="size-5" />}
          </button>
        </div>
      </div>
    </section>
  );
}
