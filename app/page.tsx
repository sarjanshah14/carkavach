import Image from "next/image";
import Link from "next/link";
import { CarFinder } from "@/components/car-finder";
import GlareHover from "@/components/GlareHover";
import { ProductRow } from "@/components/product-row";
import { brandsOf, carsOf, KINDS, kindSlugs, lowest, products, rupees } from "@/lib/shop";

const DOORS = {
  "screen-guards": { image: "/hero/screen.webp", text: "For the touch screen, meter and AC panel", position: "object-[50%_20%]" },
  "interior-ppf": { image: "/hero/ppf.webp", text: "Precut kits for the whole cabin", position: "object-[50%_60%]" },
};

export default function Home() {
  const finder = kindSlugs.map((slug) => ({
    slug, name: KINDS[slug].name,
    brands: brandsOf(KINDS[slug].kind).map((b) => ({ slug: b.slug, name: b.name, cars: carsOf(b.items).map(({ slug, name }) => ({ slug, name })) })),
  }));
  const newest = products.filter((p) => p.kind === "screen" && Number(p.years.slice(0, 4)) >= 2025);

  return (
    <>
      <section className="bg-stage pt-8 pb-10 text-white md:pt-12 md:pb-14">
        <div className="wrap">
          <h1 className="display max-w-[18ch] text-[2.1rem] md:text-[3.4rem]">Screen guards and interior PPF, cut for your car</h1>
          <div className="mt-7 grid gap-4 md:mt-9 md:grid-cols-2 md:gap-6">
            {kindSlugs.map((k) => {
              const items = products.filter((p) => p.kind === KINDS[k].kind);
              return (
                <Link key={k} href={`/${k}/`} className="group block rounded-2xl focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-white">
                  <GlareHover className="block!" height="auto" borderRadius="1rem" borderColor="var(--stage-line)" glareOpacity={0.45} transitionDuration={900} intro>
                    <div className="relative aspect-[2/1] w-full md:aspect-[16/9]">
                      <Image src={DOORS[k].image} alt="" width={1000} height={560} priority className={`absolute inset-0 size-full object-cover ${DOORS[k].position}`} />
                      <div className="absolute inset-0 bg-linear-to-t from-stage via-stage/55 via-35% to-transparent to-70%" />
                      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-4 md:p-7">
                        <div>
                          <h2 className="display text-2xl md:text-4xl">{KINDS[k].name}</h2>
                          <p className="mt-1 hidden text-white/85 sm:block">{DOORS[k].text}</p>
                        </div>
                        <span className="shrink-0 rounded-lg bg-white px-4 py-2.5 font-semibold text-foreground transition-colors group-hover:bg-primary group-hover:text-white md:px-5">
                          From {rupees(Math.min(...items.map((p) => lowest(p).price)))}
                        </span>
                      </div>
                    </div>
                  </GlareHover>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="border-b bg-muted py-7" aria-label="Find your car">
        <div className="wrap"><CarFinder kinds={finder} /></div>
      </section>

      <ProductRow title="Full interior PPF kits" href="/interior-ppf/" more="See all kits" items={products.filter((p) => p.kind === "ppf").reverse()} />
      <ProductRow title="Guards for the newest cars" href="/screen-guards/" more="See all guards" items={newest} />
      <ProductRow title="One combo for every screen" items={products.filter((p) => p.parts.length > 1)} />

      <section className="wrap mt-20">
        <h2 className="display text-2xl md:text-[1.75rem]">How ordering works</h2>
        <ol className="mt-6 grid gap-8 md:grid-cols-3 md:gap-10">
          {[
            ["Pick your car", "Choose screen guard or PPF, then your company and car. Check that the year matches."],
            ["Compare the price", "Every product shows our price and a link to the same product online."],
            ["Send it on WhatsApp", "Your car, finish and price are already typed. We reply to confirm your order."],
          ].map(([title, text], i) => (
            <li key={title} className="border-t-2 border-foreground pt-4">
              <h3 className="text-lg font-semibold">{i + 1}. {title}</h3>
              <p className="mt-1 max-w-[42ch] text-muted-foreground">{text}</p>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
