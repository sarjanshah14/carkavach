import Link from "next/link";
import { SearchIcon } from "lucide-react";
import { Logo } from "@/components/logo";
import { KINDS, kindSlugs } from "@/lib/shop";

export function SiteHeader() {
  return (
    <header className="bg-stage text-white">
      <div className="wrap flex flex-wrap items-center gap-x-8 gap-y-1 pt-3 pb-3 md:flex-nowrap md:py-4">
        <Link href="/" aria-label="CarKavach home" className="rounded-md">
          <Logo />
        </Link>
        <form action="/search/" role="search" className="order-last flex h-11 w-full overflow-hidden rounded-lg bg-white md:order-none md:flex-1">
          <label htmlFor="q" className="sr-only">Search by car</label>
          <input id="q" name="q" type="search" placeholder="Search your car, like Creta or Scorpio-N" autoComplete="off"
            className="min-w-0 flex-1 px-4 text-base text-foreground outline-none placeholder:text-muted-foreground" />
          <button className="grid w-12 place-items-center bg-primary hover:bg-[#8d1016]" aria-label="Search">
            <SearchIcon className="size-5" />
          </button>
        </form>
        <nav aria-label="Products" className="ml-auto flex gap-5 text-[0.95rem] font-medium md:ml-0 md:gap-7">
          {kindSlugs.map((k) => (
            <Link key={k} href={`/${k}/`} className="py-3 underline-offset-8 hover:underline">
              <span className="sm:hidden">{k === "interior-ppf" ? "PPF" : "Guards"}</span>
              <span className="hidden sm:inline">{KINDS[k].name}</span>
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
