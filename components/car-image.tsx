import Image from "next/image";
import type { Car } from "@/lib/shop";

export function CarImage({ car, alt = "", small = false, className = "", priority = false }: {
  car?: Car; alt?: string; small?: boolean; className?: string; priority?: boolean;
}) {
  if (!car) return null;
  return <Image src={`/cars/${small ? "s/" : ""}${car.key}.webp`} alt={alt} width={car.w} height={car.h} priority={priority} className={`${className.includes("size-full") ? "" : "h-auto"} select-none ${className}`} draggable={false} />;
}
