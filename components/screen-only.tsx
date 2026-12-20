"use client";

import { useSyncExternalStore } from "react";

const WIDE = "(width >= 48rem)";
const watch = (tell: () => void) => {
  const m = matchMedia(WIDE);
  m.addEventListener("change", tell);
  return () => m.removeEventListener("change", tell);
};

/** Leaves its content out of the page on the other kind of screen, so pictures nobody sees are not downloaded. */
export function ScreenOnly({ on, children }: { on: "phone" | "laptop"; children: React.ReactNode }) {
  const screen = useSyncExternalStore(watch, () => (matchMedia(WIDE).matches ? "laptop" : "phone"), () => null);
  return screen === on ? children : null;
}
