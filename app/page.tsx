import Image from "next/image";
import Link from "next/link";
import { CarWall } from "@/components/car-wall";
import { FilmReveal } from "@/components/film-reveal";
import { ProductRow } from "@/components/product-row";
import { Showroom } from "@/components/showroom";
import { carOf, KINDS, kindSlugs, lowest, products, rupees, wallOf } from "@/lib/shop";

const HERO = ["mahindra--thar-roxx", "hyundai--i20", "mahindra--be-6", "mahindra--xuv700", "mg--comet", "mahindra--xuv-3xo", "hyundai--creta", "hyundai--exter"];
const from = (list: typeof products) => Math.min(...list.map((p) => lowest(p).price));

export default function Home() {
  const hero = HERO.map((key) => {
    const mine = products.filter((p) => carOf(p)?.key === key);
    return {
      car: carOf(mine[0])!, brand: mine[0].brand, model: mine[0].model,
      offers: kindSlugs.flatMap((k) => {
        const list = mine.filter((p) => p.kind === KINDS[k].kind);
        return list.length ? [{ name: KINDS[k].name, href: `/${k}/${list[0].brandSlug}/${list[0].modelSlug}/`, price: from(list) }] : [];
      }),
    };
  });
  const xuv = products.filter((p) => p.kind === "ppf" && p.model === "XUV700");
  const button = "flex min-h-13 items-center justify-center rounded-xl px-4 text-center font-semibold md:px-6 md:text-lg";
  const door = "group relative flex min-h-[19rem] flex-col justify-between overflow-hidden rounded-3xl p-6 md:min-h-[27rem] md:p-9";
  const price = "relative z-10 self-start rounded-xl px-4 py-2.5 text-lg font-semibold tabular-nums";

  return (
    <>
      <Showroom cars={hero}>
        <h1 className="display max-w-[15ch] text-[2.15rem] sm:text-5xl lg:text-[min(4.6vw,4.1rem)]">Screen guards and interior PPF, cut for your exact car</h1>
        <p className="mt-3 max-w-[40ch] text-muted-foreground md:mt-5 md:text-xl">Compare with the online price, then order on WhatsApp.</p>
        <div className="mt-5 grid grid-cols-2 gap-2.5 sm:flex md:mt-8 md:gap-3">
          <Link href="/screen-guards/" className={`${button} bg-foreground text-white hover:bg-foreground/85`}>Screen guards</Link>
          <Link href="/interior-ppf/" className={`${button} border border-foreground hover:bg-white`}>Interior PPF</Link>
        </div>
      </Showroom>

      <section className="wrap mt-4 grid gap-3 md:mt-6 md:grid-cols-2 md:gap-5" aria-label="Choose a product">
        <Link href="/screen-guards/" className={`${door} bg-muted`}>
          <div className="relative z-10">
            <h2 className="display text-3xl lg:text-5xl">Screen guards</h2>
            <p className="mt-2 text-muted-foreground md:text-lg">Touch screen, meter and AC panel</p>
          </div>
          <Image src="/hero/screen.webp" alt="" width={1400} height={520} className="absolute top-[36%] right-[-8%] w-[98%] max-w-none transition-transform duration-700 ease-out group-hover:translate-x-[-3%]" />
          <span className={`${price} bg-white`}>From {rupees(from(products.filter((p) => p.kind === "screen")))}</span>
        </Link>
        <Link href="/interior-ppf/" className={`${door} bg-foreground text-white`}>
          <Image src="/hero/cabin-film.webp" alt="" width={1956} height={810} className="absolute inset-x-0 bottom-0 h-[70%] w-full object-cover object-[12%_100%] transition-transform duration-700 ease-out group-hover:scale-104" />
          <div className="absolute inset-x-0 bottom-[40%] h-[31%] bg-linear-to-b from-foreground to-transparent" />
          <div className="relative z-10">
            <h2 className="display text-3xl lg:text-5xl">Interior PPF cut</h2>
            <p className="mt-2 text-stage-text md:text-lg">Precut film for the whole cabin</p>
          </div>
          <span className={`${price} bg-white text-foreground`}>From {rupees(from(products.filter((p) => p.kind === "ppf")))}</span>
        </Link>
      </section>

      <div className="mt-16 md:mt-24"><CarWall title="Which car is yours?" kinds={kindSlugs.map((k) => ({ slug: k, name: KINDS[k].name, cars: wallOf(k) }))} /></div>

      <section className="mt-16 bg-foreground text-white md:mt-24">
        <div className="wrap flex flex-wrap items-end justify-between gap-x-10 gap-y-5 pt-14 pb-10 md:pt-20">
          <div>
            <h2 className="display max-w-[16ch] text-3xl md:text-5xl">Slide to see what the film covers</h2>
            <p className="mt-4 max-w-[46ch] text-lg text-stage-text">Every blue part is one precut piece in the XUV700 kit. The film itself is clear, so your cabin keeps its look.</p>
          </div>
          <Link href="/interior-ppf/mahindra/xuv700/" className="rounded-xl bg-white px-6 py-3.5 text-lg font-semibold text-foreground hover:bg-white/85">XUV700 kit, {rupees(from(xuv))}</Link>
        </div>
        <FilmReveal />
      </section>

      <ProductRow title="Full interior PPF kits" href="/interior-ppf/" more="See all" items={pickKits()} />
      <ProductRow title="One combo, every screen" href="/screen-guards/" more="See all" items={products.filter((p) => p.kind === "screen" && p.parts.length > 1)} />

      <section className="mt-16 md:mt-24">
        <div className="wrap border-t pt-14 md:pt-20">
          <h2 className="display text-3xl md:text-5xl">Order in three steps</h2>
          <ol className="mt-8 grid gap-7 md:mt-12 md:grid-cols-3 md:gap-10">
            {[
              ["Pick your car", "Choose screen guard or PPF, then your company and car. Check that the year matches."],
              ["Compare the price", "Every product shows our price and a link to the same product online."],
              ["Send it on WhatsApp", "Your car, finish and price are already typed. We reply to confirm your order."],
            ].map(([title, text], i) => (
              <li key={title} className="grid grid-cols-[2.5rem_1fr] md:block">
                <span className="display text-3xl text-primary md:text-5xl" aria-hidden="true">{i + 1}</span>
                <div>
                  <h3 className="text-xl font-bold md:mt-4">{title}</h3>
                  <p className="mt-1.5 max-w-[38ch] text-muted-foreground md:text-lg">{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}

/** One kit per company first, so the row isn't twelve Mahindras. */
function pickKits() {
  const kits = products.filter((p) => p.kind === "ppf");
  const firsts = kits.filter((p, i) => kits.findIndex((x) => x.brand === p.brand) === i);
  return [...firsts, ...kits.filter((p) => !firsts.includes(p))].slice(0, 16);
}
