import Link from "next/link";
import { SearchIcon } from "lucide-react";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { KINDS, kindSlugs } from "@/lib/shop";

/** Phones: one slim bar that stays at the top. Larger screens: sits on top of the first section. */
export function SiteHeader() {
  return (
    <header className="inset-x-0 top-0 z-30 max-md:sticky max-md:border-b max-md:bg-background md:absolute">
      <div className="wrap flex items-center gap-2.5 py-2 md:gap-x-8 md:pt-5">
        <Link href="/" aria-label="CarKavach home" className="shrink-0 rounded-md"><Logo /></Link>
        <form action="/search/" role="search" className="flex h-10 min-w-0 flex-1 overflow-hidden rounded-lg border border-input bg-card focus-within:border-foreground md:mx-auto md:h-12 md:max-w-xl md:rounded-full md:border-foreground/25">
          <label htmlFor="q" className="sr-only">Search by car</label>
          {/* 16px text: iPhones zoom the page when a smaller field is tapped */}
          <input id="q" name="q" type="search" placeholder="Search your car" autoComplete="off"
            className="min-w-0 flex-1 pl-3 text-base outline-none placeholder:text-sm placeholder:text-muted-foreground md:px-5 md:font-medium md:placeholder:text-base" />
          <button className="grid w-10 shrink-0 place-items-center text-foreground md:w-14" aria-label="Search"><SearchIcon className="size-4.5 md:size-5" /></button>
        </form>
        <nav aria-label="Products" className="hidden gap-7 font-semibold md:flex">
          {kindSlugs.map((k) => <Link key={k} href={`/${k}/`} className="py-3 decoration-2 underline-offset-8 hover:underline">{KINDS[k].name}</Link>)}
        </nav>
        <ThemeToggle />
      </div>
    </header>
  );
}
