import carData from "@/data/cars.json";
import data from "@/data/products.json";

export type Variant = { finish: string; fit: string; price: number; online: number | null; image: string | null };
export type Kind = "screen" | "ppf";
export type Product = {
  slug: string; kind: Kind; brand: string; brandSlug: string; model: string; modelSlug: string; years: string;
  name: string; size: string; what: string; parts: string[]; note: string; link: string; checked: string;
  images: string[]; variants: Variant[];
};

export const products = data as Product[];

/** A cut-out picture of each car, and which way it faces. */
export type Car = { key: string; w: number; h: number; faces: string };
const cars = carData as Record<string, Omit<Car, "key">>;
export const carOf = (p: { brandSlug: string; modelSlug: string }): Car | undefined => {
  const key = `${p.brandSlug}--${p.modelSlug}`;
  return cars[key] && { key, ...cars[key] };
};

export const KINDS = {
  "screen-guards": { kind: "screen", name: "Screen guards", one: "Screen guard" },
  "interior-ppf": { kind: "ppf", name: "Interior PPF cut", one: "Interior PPF" },
} as const;
export type KindSlug = keyof typeof KINDS;
export const kindSlugs = Object.keys(KINDS) as KindSlug[];
export const kindSlugOf = (k: Kind) => kindSlugs.find((s) => KINDS[s].kind === k)!;

const WHATSAPP = "919426534349";
export const whatsapp = (text: string) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;
export const PHONE = "+91 94265 34349";

export const rupees = (n: number) => "₹" + n.toLocaleString("en-IN");
export const titleOf = (p: Product) => [p.name, p.size, p.what].filter(Boolean).join(" ");
export const hrefOf = (p: Product) => `/product/${p.slug}/`;
export const lowest = (p: Product) => p.variants.reduce((a, b) => (b.price < a.price ? b : a));

export type Group = { slug: string; name: string; items: Product[] };
function group(list: Product[], slug: (p: Product) => string, name: (p: Product) => string): Group[] {
  const map = new Map<string, Group>();
  for (const p of list) {
    const g = map.get(slug(p)) ?? { slug: slug(p), name: name(p), items: [] };
    g.items.push(p);
    map.set(g.slug, g);
  }
  return [...map.values()];
}
export const brandsOf = (from: Kind | Product[]) =>
  group(typeof from === "string" ? products.filter((p) => p.kind === from) : from, (p) => p.brandSlug, (p) => p.brand);
export const carsOf = (list: Product[]) =>
  group(list, (p) => p.modelSlug, (p) => p.model).sort((a, b) => a.name.localeCompare(b.name));
export const count = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

/** One product per company first, so a row isn't twelve Mahindras. */
export const mixed = (list: Product[]) => {
  const firsts = list.filter((p, i) => list.findIndex((x) => x.brand === p.brand) === i);
  return [...firsts, ...list.filter((p) => !firsts.includes(p))];
};

/** The car that stands for a company: the brightest one we have. */
const STARS = ["hyundai--exter", "kia--sonet", "mahindra--thar-roxx", "mg--comet", "tata--punch-ev", "toyota--urban-cruiser-hyryder", "maruti-suzuki--grand-vitara"];
export const starOf = (items: Product[]) => {
  const list = items.map(carOf).filter((c) => c !== undefined);
  return list.find((c) => STARS.includes(c.key)) ?? list[0];
};

/** One entry per car for the wall of cars. Alternates companies so shapes mix. */
export function wallOf(kind: KindSlug) {
  const lists = brandsOf(KINDS[kind].kind).map((b) => carsOf(b.items).map((c) => ({
    car: carOf(c.items[0]), photo: c.items[0].images[0], brand: b.name, brandSlug: b.slug, model: c.name, href: `/${kind}/${b.slug}/${c.slug}/`,
    from: Math.min(...c.items.map((p) => lowest(p).price)),
  })));
  const out = [];
  for (let i = 0; i < Math.max(...lists.map((l) => l.length)); i++) for (const l of lists) if (l[i]) out.push(l[i]);
  return out.sort((a, b) => Number(!a.car) - Number(!b.car)); // cars with a cut-out picture first
}
