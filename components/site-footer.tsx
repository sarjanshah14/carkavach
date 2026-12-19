import Link from "next/link";
import { CarImage } from "@/components/car-image";
import { Logo } from "@/components/logo";
import { brandsOf, carOf, KINDS, kindSlugs, PHONE, whatsapp } from "@/lib/shop";

const TRAFFIC = ["mahindra--xuv700", "hyundai--i20", "kia--sonet", "mg--comet", "tata--punch-ev", "hyundai--creta-ev", "hyundai--venue", "mahindra--xuv-3xo", "hyundai--exter", "mercedes-benz--e-class", "mg--hector", "kia--ev9"]
  .map((key) => { const [brandSlug, modelSlug] = key.split("--"); return carOf({ brandSlug, modelSlug }); });

export function SiteFooter() {
  return (
    <footer className="mt-20 md:mt-28">
      <div className="overflow-hidden" aria-hidden="true">
        <div className="traffic flex w-max items-end">
          {[...TRAFFIC, ...TRAFFIC].map((car, i) => <CarImage key={i} car={car} sizes="224px" className="mr-10 -mb-1 w-40 shrink-0 md:mr-16 md:w-56" />)}
        </div>
      </div>
      <div className="relative bg-stage text-stage-text">
        <div className="wrap grid grid-cols-2 gap-x-6 gap-y-10 py-14 md:grid-cols-[1.6fr_1fr_1fr_1.2fr]">
          <div className="col-span-2 md:col-span-1">
            <Link href="/" className="text-white" aria-label="CarKavach home"><Logo /></Link>
            <p className="mt-4 max-w-[34ch]">Screen guards and interior PPF, cut for your exact car. Based in Bhavnagar, Gujarat.</p>
          </div>
          {kindSlugs.map((k) => (
            <nav key={k} aria-label={KINDS[k].name}>
              <h2 className="font-semibold text-white">{KINDS[k].name}</h2>
              <ul className="mt-3">
                {brandsOf(KINDS[k].kind).map((b) => (
                  <li key={b.slug}><Link href={`/${k}/${b.slug}/`} className="inline-block py-1.5 hover:text-white hover:underline">{b.name}</Link></li>
                ))}
              </ul>
            </nav>
          ))}
          <div className="col-span-2 md:col-span-1">
            <h2 className="font-semibold text-white">Order or ask</h2>
            <a href={whatsapp("Hi CarKavach, I have a question about my car.")} target="_blank" rel="noopener"
              className="mt-3 inline-block py-1.5 text-xl font-bold text-white hover:underline">{PHONE}</a>
            <p>Message us on WhatsApp with your car model and year.</p>
          </div>
        </div>
        <div className="border-t border-stage-line">
          <p className="wrap py-5 text-sm">
            Online price links open another seller&apos;s website, where prices can change. Car names belong to their makers and are used only to show fit.
          </p>
        </div>
      </div>
    </footer>
  );
}
