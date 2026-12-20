import type { Car } from "@/lib/shop";

/** A cut-out car. `sizes` says how wide it is shown, so phones and sharp screens each get the right file. `photo` stands in when there is no car. */
export function CarImage({ car, photo, alt = "", sizes = "(min-width: 768px) 260px, 30vw", className = "", priority = false }: {
  car?: Car; photo?: string; alt?: string; sizes?: string; className?: string; priority?: boolean;
}) {
  if (!car && !photo) return null;
  const file = (dir: string) => `/cars/${dir}${car?.key}.webp`;
  const source = car
    ? { src: file("m/"), srcSet: `${file("s/")} 480w, ${file("m/")} 960w, ${file("")} 1800w`, sizes, width: car.w, height: car.h }
    : { src: `/thumbs/${photo}`, width: 520, height: 520 };
  return (
    // eslint-disable-next-line @next/next/no-img-element -- static export has no image server; the sizes are made by hand
    <img {...source} alt={alt} loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : undefined} decoding="async" draggable={false}
      className={`${className.includes("size-full") ? "" : "h-auto"} select-none ${className}`} />
  );
}
