import Link from "next/link";
import { SearchIcon } from "lucide-react";
import { Logo } from "@/components/logo";
import { KINDS, kindSlugs } from "@/lib/shop";

export function SiteHeader() {
  return (
    <header className="absolute inset-x-0 top-0 z-30">
      <div className="wrap flex flex-wrap items-center gap-x-8 gap-y-2 pt-3 md:flex-nowrap md:pt-5">
        <Link href="/" aria-label="CarKavach home" className="rounded-md"><Logo /></Link>
        <form action="/search/" role="search" className="order-last flex h-12 w-full overflow-hidden rounded-full border border-foreground/25 bg-white focus-within:border-foreground md:order-none md:mx-auto md:max-w-xl md:flex-1">
          <label htmlFor="q" className="sr-only">Search by car</label>
          <input id="q" name="q" type="search" placeholder="Search your car" autoComplete="off"
            className="min-w-0 flex-1 px-5 text-base font-medium outline-none placeholder:text-muted-foreground" />
          <button className="grid w-14 place-items-center text-foreground" aria-label="Search"><SearchIcon className="size-5" /></button>
        </form>
        <nav aria-label="Products" className="ml-auto flex gap-5 font-semibold md:ml-0 md:gap-7">
          {kindSlugs.map((k) => (
            <Link key={k} href={`/${k}/`} className="py-3 decoration-2 underline-offset-8 hover:underline">
              <span className="sm:hidden">{k === "interior-ppf" ? "PPF" : "Guards"}</span>
              <span className="hidden sm:inline">{KINDS[k].name}</span>
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
