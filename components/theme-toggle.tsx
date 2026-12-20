"use client";

import { MoonIcon, SunIcon } from "lucide-react";

/** Light or dark. The choice is kept in the browser and put back by the script in the layout before the page paints. */
export function ThemeToggle() {
  const flip = () => {
    const dark = document.documentElement.classList.toggle("dark");
    try { localStorage.setItem("theme", dark ? "dark" : "light"); } catch {} // private windows may refuse
  };
  return (
    <button type="button" onClick={flip} aria-label="Switch between light and dark" title="Light or dark"
      className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-full border border-input bg-card hover:border-foreground md:size-12 md:border-foreground/25">
      <MoonIcon className="size-4.5 md:size-5 dark:hidden" /><SunIcon className="hidden size-4.5 md:size-5 dark:block" />
    </button>
  );
}
