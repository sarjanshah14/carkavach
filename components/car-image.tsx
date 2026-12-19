import type { Car } from "@/lib/shop";

/** A cut-out car. `sizes` says how wide it is shown, so phones and sharp screens each get the right file. */
export function CarImage({ car, alt = "", sizes = "(min-width: 768px) 260px, 45vw", className = "", priority = false }: {
  car?: Car; alt?: string; sizes?: string; className?: string; priority?: boolean;
}) {
  if (!car) return null;
  const file = (dir: string) => `/cars/${dir}${car.key}.webp`;
  return (
    // eslint-disable-next-line @next/next/no-img-element -- static export has no image server; the sizes are made by hand
    <img src={file("m/")} srcSet={`${file("s/")} 480w, ${file("m/")} 960w, ${file("")} 1800w`} sizes={sizes} alt={alt} width={car.w} height={car.h}
      loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : undefined} decoding="async" draggable={false}
      className={`${className.includes("size-full") ? "" : "h-auto"} select-none ${className}`} />
  );
}
