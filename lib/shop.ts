import data from "@/data/products.json";

export type Variant = { finish: string; fit: string; price: number; online: number | null; image: string | null };
export type Kind = "screen" | "ppf";
export type Product = {
  slug: string; kind: Kind; brand: string; brandSlug: string; model: string; modelSlug: string; years: string;
  name: string; size: string; what: string; parts: string[]; note: string; link: string; checked: string;
  images: string[]; variants: Variant[];
};

export const products = data as Product[];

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
export const brandsOf = (kind: Kind) =>
  group(products.filter((p) => p.kind === kind), (p) => p.brandSlug, (p) => p.brand);
export const carsOf = (list: Product[]) =>
  group(list, (p) => p.modelSlug, (p) => p.model).sort((a, b) => a.name.localeCompare(b.name));
export const count = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;
