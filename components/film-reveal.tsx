"use client";

import { useState } from "react";
import Image from "next/image";
import { MoveHorizontalIcon } from "lucide-react";

/** Drag across a real cabin photo to light up the parts a kit covers. */
export function FilmReveal() {
  const [x, setX] = useState(62);
  return (
    <div className="relative aspect-[16/9] overflow-hidden select-none sm:aspect-[2/1] lg:aspect-[2.35/1]">
      <Image src="/hero/cabin-bare.webp" alt="XUV700 cabin without film" fill className="object-cover object-bottom" />
      <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - x}% 0 0)` }}>
        <Image src="/hero/cabin-film.webp" alt="The same cabin with the film-covered parts shown in blue" fill className="object-cover object-bottom" />
      </div>
      <div className="pointer-events-none absolute inset-y-0 w-1 -translate-x-1/2 bg-white" style={{ left: `${x}%` }}>
        <span className="absolute top-1/2 left-1/2 grid size-10 -translate-1/2 place-items-center rounded-full bg-white text-foreground md:size-14"><MoveHorizontalIcon className="size-5 md:size-6" /></span>
      </div>
      <input type="range" min={0} max={100} value={x} onChange={(e) => setX(Number(e.target.value))} aria-label="Slide to show the film"
        className="absolute inset-0 size-full cursor-ew-resize touch-pan-y opacity-0" />
    </div>
  );
}
