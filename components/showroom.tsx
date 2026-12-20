"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { PauseIcon, PlayIcon } from "lucide-react";
import { CarImage } from "@/components/car-image";
import { rupees, type Car } from "@/lib/shop";

export type ShowroomCar = { car: Car; brand: string; model: string; offers: { name: string; href: string; price: number }[] };

const SIZES = "(min-width: 1024px) 740px, (min-width: 768px) 60vw, 1px";
const FILL = "absolute inset-0 size-full object-contain object-bottom";

/** The message on one side, a car driving into the studio on the other. Phones show only the message. */
export function Showroom({ cars, children }: { cars: ShowroomCar[]; children: React.ReactNode }) {
  const [{ now, before }, setShow] = useState<{ now: number; before: number | null }>({ now: 0, before: null });
  const [playing, setPlaying] = useState(true);
  const touch = useRef(0);
  const list = useRef<HTMLUListElement>(null);
  const go = (next: number) => { setPlaying(false); setShow((s) => (s.now === next ? s : { now: next, before: s.now })); };

  useEffect(() => {
    if (!playing || matchMedia("(prefers-reduced-motion: reduce), (width < 64rem)").matches) return; // phones stay still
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
      <div className="wrap grid items-center gap-x-16 gap-y-2 pb-2.5 lg:gap-y-5 lg:min-h-[min(calc(100svh-6.5rem),46rem)] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:pb-12">
        <div className="relative z-10 pt-3.5 lg:pt-0">{children}</div>

        <div className="min-w-0 max-md:hidden">
          <div className="max-lg:grid max-lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] max-lg:items-center max-lg:gap-4">
          <div className="relative mx-auto aspect-[1.8/1] max-h-[46svh] w-full touch-pan-y lg:aspect-[2/1]"
            onTouchStart={(e) => { touch.current = e.touches[0].clientX; }}
            onTouchEnd={(e) => { const d = e.changedTouches[0].clientX - touch.current; if (Math.abs(d) > 40) go((now + (d < 0 ? 1 : cars.length - 1)) % cars.length); }}>
            <div className="absolute inset-x-[8%] -bottom-1 h-[8%] rounded-[50%] bg-black/35 dark:bg-black/70 blur-lg" aria-hidden="true" />
            {/* Soft left edge in the gap beside the headline: cars vanish into it and appear from it, never behind the words. */}
            <div className="pointer-events-none absolute inset-0 lg:-inset-y-4 lg:-right-[60vw] lg:-left-16 lg:[mask-image:linear-gradient(to_right,transparent,black_4rem)]">
              <div className="absolute inset-0 lg:inset-y-4 lg:right-[60vw] lg:left-16">
                {leaving && <CarImage key={`out-${leaving.key}-${now}`} car={leaving} sizes={SIZES} priority className={`max-lg:hidden ${FILL} ${leaving.faces === "right" ? "drive-out-right" : "drive-out-left"}`} />}
                <CarImage key={car.key} car={car} alt={`${brand} ${model}`} sizes={SIZES} priority
                  className={`${FILL} ${before === null ? "" : car.faces === "right" ? "lg:drive-in-right" : "lg:drive-in-left"}`} />
              </div>
            </div>
          </div>

          <div className="lg:mt-7 lg:flex lg:flex-wrap lg:items-baseline lg:justify-between lg:gap-x-6">
            <p className="text-[0.9375rem] leading-tight font-semibold lg:text-2xl lg:font-bold">{brand} {model}</p>
            <p className="mt-1 flex flex-col lg:mt-0 lg:flex-row lg:gap-x-5">
              {offers.map((o) => (
                <Link key={o.href} href={o.href} className="py-1.5 text-[0.8125rem] underline decoration-foreground/30 underline-offset-4 hover:decoration-foreground lg:text-base">
                  {o.name} <span className="font-bold tabular-nums">{rupees(o.price)}</span>
                </Link>
              ))}
            </p>
          </div>
          </div>

          <div className="mt-2 flex items-center gap-1 border-t border-foreground/15 pt-2 lg:mt-3 lg:pt-3">
            <ul ref={list} className="no-bar relative -mx-3 flex flex-1 gap-1 overflow-x-auto px-3 lg:mx-0 lg:justify-between lg:px-0">
              {cars.map((c, i) => (
                <li key={c.car.key} className="shrink-0">
                  <button onClick={() => go(i)} aria-label={`Show ${c.brand} ${c.model}`} aria-pressed={i === now}
                    className="grid h-11 w-16 place-items-center lg:h-14 lg:w-19 rounded-lg px-1.5 opacity-60 transition-opacity hover:opacity-100 aria-pressed:bg-card aria-pressed:opacity-100">
                    <CarImage car={c.car} sizes="80px" className="max-h-8 w-full object-contain lg:max-h-11" />
                  </button>
                </li>
              ))}
            </ul>
            <button onClick={() => setPlaying(!playing)} aria-label={playing ? "Pause the cars" : "Play the cars"} className="hidden size-11 shrink-0 lg:grid place-items-center rounded-full hover:bg-card">
              {playing ? <PauseIcon className="size-4" /> : <PlayIcon className="size-4" />}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
