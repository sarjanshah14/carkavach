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
  const door = "group relative flex min-h-[21rem] flex-col justify-between overflow-hidden p-6 md:min-h-[30rem] md:p-10 outline-offset-[-6px]";
  const tag = "display relative z-10 self-start rounded-2xl px-5 py-3 text-2xl transition-transform group-hover:-translate-y-1 md:text-3xl";

  return (
    <>
      <Showroom cars={hero} />

      <section className="grid md:grid-cols-2" aria-label="Choose a product">
        <Link href="/screen-guards/" className={`${door} bg-[#5CC8F5]`}>
          <div className="relative z-10">
            <h2 className="display text-5xl lg:text-7xl">Screen guards</h2>
            <p className="mt-3 text-lg font-medium md:text-xl">Touch screen, meter and AC panel</p>
          </div>
          <Image src="/hero/screen.webp" alt="" width={1400} height={520} className="absolute top-[52%] right-[-12%] md:top-[46%] w-[104%] max-w-none rotate-[-4deg] transition-transform duration-700 ease-out group-hover:translate-x-[-4%] group-hover:rotate-[-1deg]" />
          <span className={`${tag} bg-foreground text-white`}>From {rupees(from(products.filter((p) => p.kind === "screen")))}</span>
        </Link>
        <Link href="/interior-ppf/" className={`${door} bg-foreground text-white`}>
          <Image src="/hero/cabin-film.webp" alt="" width={1956} height={810} className="absolute inset-x-0 bottom-0 h-[68%] w-full object-cover object-[12%_100%] transition-transform duration-700 ease-out group-hover:scale-106" />
          <div className="absolute inset-x-0 bottom-[38%] h-[31%] bg-linear-to-b from-foreground to-transparent" />
          <div className="relative z-10">
            <h2 className="display text-5xl lg:text-7xl">Interior PPF cut</h2>
            <p className="mt-3 text-lg font-medium md:text-xl">Precut film for the whole cabin</p>
          </div>
          <span className={`${tag} bg-white text-foreground`}>From {rupees(from(products.filter((p) => p.kind === "ppf")))}</span>
        </Link>
      </section>

      <div className="mt-24"><CarWall title="Which car is yours?" kinds={kindSlugs.map((k) => ({ slug: k, name: KINDS[k].name, cars: wallOf(k) }))} /></div>

      <section className="mt-24 bg-foreground text-white">
        <div className="wrap flex flex-wrap items-end justify-between gap-x-10 gap-y-5 pt-14 pb-10 md:pt-20">
          <div>
            <h2 className="display max-w-[14ch] text-4xl md:text-6xl">Slide to see what the film covers</h2>
            <p className="mt-4 max-w-[46ch] text-lg text-stage-text">Every blue part is one precut piece in the XUV700 kit. The film itself is clear, so your cabin keeps its look.</p>
          </div>
          <Link href="/interior-ppf/mahindra/xuv700/" className="rounded-2xl bg-white px-6 py-4 text-lg font-bold text-foreground transition-transform hover:-translate-y-1">XUV700 kit, {rupees(from(xuv))}</Link>
        </div>
        <FilmReveal />
      </section>

      <ProductRow title="Full interior PPF kits" href="/interior-ppf/" more="See all" items={pickKits()} />
      <ProductRow title="One combo, every screen" href="/screen-guards/" more="See all" items={products.filter((p) => p.kind === "screen" && p.parts.length > 1)} />

      <section className="mt-24 bg-[#C6EE3D]">
        <div className="wrap py-16 md:py-24">
          <h2 className="display text-4xl md:text-6xl">Order in three steps</h2>
          <ol className="mt-12 grid gap-10 md:grid-cols-3">
            {[
              ["Pick your car", "Choose screen guard or PPF, then your company and car. Check that the year matches."],
              ["Compare the price", "Every product shows our price and a link to the same product online."],
              ["Send it on WhatsApp", "Your car, finish and price are already typed. We reply to confirm your order."],
            ].map(([title, text], i) => (
              <li key={title}>
                <span className="giant block text-8xl md:text-9xl" aria-hidden="true">{i + 1}</span>
                <h3 className="mt-5 text-2xl font-extrabold">{title}</h3>
                <p className="mt-2 max-w-[38ch] text-lg">{text}</p>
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
