import Link from "next/link";
import { Logo } from "@/components/logo";
import { brandsOf, KINDS, kindSlugs, PHONE, whatsapp } from "@/lib/shop";

export function SiteFooter() {
  return (
    <footer className="mt-12 bg-stage text-sm text-stage-text md:mt-28 md:text-base">
      <div className="wrap">
        <div className="flex flex-wrap items-center justify-between gap-x-10 gap-y-4 border-b border-stage-line py-7 md:py-12">
          <div>
            <h2 className="text-base font-semibold text-white md:text-2xl">Can&apos;t find your car?</h2>
            <p className="mt-1">Send us the model and year. We will check if a guard or kit is made for it.</p>
          </div>
          <a href={whatsapp("Hi CarKavach, I can't find my car on your website. My car is: ")} target="_blank" rel="noopener"
            className="flex h-11 items-center rounded-lg bg-white px-5 font-semibold text-foreground hover:bg-white/85 max-sm:w-full max-sm:justify-center md:h-13 md:rounded-xl md:px-7">
            Ask on WhatsApp
          </a>
        </div>

        <div className="grid gap-x-12 gap-y-7 py-7 md:grid-cols-[1.1fr_1.25fr_1.25fr] md:py-14">
          <div>
            <Link href="/" className="inline-block text-white" aria-label="CarKavach home"><Logo /></Link>
            <p className="mt-3 max-w-[32ch] md:mt-5">Screen guards and interior PPF, cut for your exact car.</p>
            <p className="mt-3 md:mt-5">Bhavnagar, Gujarat</p>
            <a href={whatsapp("Hi CarKavach, I have a question about my car.")} target="_blank" rel="noopener" className="inline-block py-1 font-semibold text-white hover:underline md:text-lg">{PHONE}</a>
          </div>
          {kindSlugs.map((k) => (
            <nav key={k} aria-label={KINDS[k].name} className="max-md:border-t max-md:border-stage-line max-md:pt-5">
              <h2 className="font-semibold text-white"><Link href={`/${k}/`} className="hover:underline">{KINDS[k].name}</Link></h2>
              <ul className="mt-2 flex flex-wrap gap-x-5 md:mt-4 md:block md:columns-2 md:gap-x-8">
                {brandsOf(KINDS[k].kind).map((b) => (
                  <li key={b.slug}><Link href={`/${k}/${b.slug}/`} className="inline-block py-1.5 hover:text-white hover:underline">{b.name}</Link></li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <p className="border-t border-stage-line py-5 text-xs leading-relaxed md:py-7 md:text-sm">
          Online price links open another seller&apos;s website, where prices can change. Car names belong to their makers and are used only to show fit.
        </p>
      </div>
    </footer>
  );
}
