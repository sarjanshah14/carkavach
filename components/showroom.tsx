"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { PauseIcon, PlayIcon } from "lucide-react";
import { CarImage } from "@/components/car-image";
import { rupees, type Car } from "@/lib/shop";

export type ShowroomCar = { car: Car; brand: string; model: string; offers: { name: string; href: string; price: number }[] };

const SIZES = "(min-width: 1024px) 740px, 94vw";
const FILL = "absolute inset-0 size-full object-contain object-bottom";

/** The message on one side, a car driving into the studio on the other. Tap or swipe to change the car. */
export function Showroom({ cars, children }: { cars: ShowroomCar[]; children: React.ReactNode }) {
  const [{ now, before }, setShow] = useState<{ now: number; before: number | null }>({ now: 0, before: null });
  const [playing, setPlaying] = useState(true);
  const touch = useRef(0);
  const list = useRef<HTMLUListElement>(null);
  const go = (next: number) => { setPlaying(false); setShow((s) => (s.now === next ? s : { now: next, before: s.now })); };

  useEffect(() => {
    if (!playing || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => { if (!document.hidden && scrollY < innerHeight / 2) setShow((s) => ({ now: (s.now + 1) % cars.length, before: s.now })); }, 4800);
    return () => clearInterval(t);
  }, [playing, cars.length]);

  // Keep the chosen car visible in the strip without moving the page.
  useEffect(() => {
    const ul = list.current, li = ul?.children[now] as HTMLElement | undefined;
    if (ul && li) ul.scrollTo({ left: li.offsetLeft - (ul.clientWidth - li.clientWidth) / 2, behavior: "smooth" });
  }, [now]);

  const { car, brand, model, offers } = cars[now];
  const leaving = before === null ? null : cars[before].car;

  return (
    <section className="studio under-header overflow-hidden">
      <div className="wrap grid items-center gap-x-10 gap-y-5 pb-6 lg:min-h-[min(calc(100svh-6.5rem),46rem)] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:pb-12">
        <div className="relative z-10 pt-3 lg:pt-0">{children}</div>

        <div className="min-w-0">
          <div className="relative mx-auto aspect-[2/1] max-h-[46svh] w-full touch-pan-y"
            onTouchStart={(e) => { touch.current = e.touches[0].clientX; }}
            onTouchEnd={(e) => { const d = e.changedTouches[0].clientX - touch.current; if (Math.abs(d) > 40) go((now + (d < 0 ? 1 : cars.length - 1)) % cars.length); }}>
            <div className="absolute inset-x-[8%] -bottom-1 h-[8%] rounded-[50%] bg-foreground/35 blur-lg" aria-hidden="true" />
            {leaving && <CarImage key={`out-${leaving.key}-${now}`} car={leaving} sizes={SIZES} priority className={`${FILL} ${leaving.faces === "right" ? "drive-out-right" : "drive-out-left"}`} />}
            <CarImage key={car.key} car={car} alt={`${brand} ${model}`} sizes={SIZES} priority
              className={`${FILL} ${before === null ? "" : car.faces === "right" ? "drive-in-right" : "drive-in-left"}`} />
          </div>

          <div className="mt-5 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 lg:mt-7">
            <p className="text-xl font-bold md:text-2xl">{brand} {model}</p>
            <p className="flex flex-wrap gap-x-5">
              {offers.map((o) => (
                <Link key={o.href} href={o.href} className="py-1.5 underline decoration-foreground/30 underline-offset-4 hover:decoration-foreground">
                  {o.name} <span className="font-bold tabular-nums">{rupees(o.price)}</span>
                </Link>
              ))}
            </p>
          </div>

          <div className="mt-3 flex items-center gap-1 border-t border-foreground/15 pt-3">
            <ul ref={list} className="no-bar relative -ml-4 flex flex-1 gap-1 overflow-x-auto pl-4 lg:ml-0 lg:justify-between lg:pl-0">
              {cars.map((c, i) => (
                <li key={c.car.key} className="shrink-0">
                  <button onClick={() => go(i)} aria-label={`Show ${c.brand} ${c.model}`} aria-pressed={i === now}
                    className="grid h-14 w-19 place-items-center rounded-lg px-1.5 opacity-60 transition-opacity hover:opacity-100 aria-pressed:bg-white aria-pressed:opacity-100">
                    <CarImage car={c.car} sizes="80px" className="max-h-11 w-full object-contain" />
                  </button>
                </li>
              ))}
            </ul>
            <button onClick={() => setPlaying(!playing)} aria-label={playing ? "Pause the cars" : "Play the cars"} className="grid size-11 shrink-0 place-items-center rounded-full hover:bg-white">
              {playing ? <PauseIcon className="size-4" /> : <PlayIcon className="size-4" />}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
