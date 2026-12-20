"use client";

import { useSyncExternalStore } from "react";

const WIDE = "(width >= 48rem)";
const watch = (tell: () => void) => {
  const m = matchMedia(WIDE);
  m.addEventListener("change", tell);
  return () => m.removeEventListener("change", tell);
};

/** Leaves its content out of the page on phones. Hiding it with CSS is not enough: Chrome still downloads the pictures. */
export function LaptopOnly({ children }: { children: React.ReactNode }) {
  return useSyncExternalStore(watch, () => matchMedia(WIDE).matches, () => false) ? children : null;
}
