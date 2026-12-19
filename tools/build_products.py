"""Turn the two Excel price lists into data/products.json for the website.

Change prices in Excel, save, then run:  npm run products
Product options and photos come from tools/ucp_catalog.json (the store's official catalog)
and, when present, tools/galleries.json (extra gallery photos).
"""
import json
import re
import zipfile
from pathlib import Path
from xml.etree import ElementTree as ET

ROOT = Path(__file__).resolve().parent.parent
PHOTOS = ROOT / "public" / "products"
NS = {"m": "http://schemas.openxmlformats.org/spreadsheetml/2006/main"}
CHECKED = "2026-12-20"  # the day the online prices were read

BRANDS = {"TATA": "Tata", "Vinfast": "VinFast", "Mercedes Benz": "Mercedes-Benz"}  # as the makers write them


def read_sheet(path):
    """First sheet as (row number, {header: value}) pairs. Standard library only."""
    with zipfile.ZipFile(path) as z:
        shared = []
        if "xl/sharedStrings.xml" in z.namelist():
            shared = ["".join(t.text or "" for t in si.iterfind(".//m:t", NS))
                      for si in ET.fromstring(z.read("xl/sharedStrings.xml"))]
        sheet = ET.fromstring(z.read("xl/worksheets/sheet1.xml"))
    header = None
    for row in sheet.iterfind(".//m:row", NS):
        cells = {}
        for c in row.iterfind("m:c", NS):
            if c.get("t") == "inlineStr":
                value = "".join(t.text or "" for t in c.iterfind(".//m:t", NS))
            else:
                value = c.findtext("m:v", "", NS)
                if c.get("t") == "s":
                    value = shared[int(value)]
            cells[re.sub(r"\d", "", c.get("r"))] = value.strip()
        if header is None:
            header = cells
        elif any(cells.values()):
            yield int(row.get("r")), {name: cells.get(col, "") for col, name in header.items()}


def slug(s):
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")


def finish_of(text):
    t = text.lower()
    if "matte" in t or "frosted" in t:
        return "Matte"
    return "Glossy" if "gloss" in t or "clear" in t else ""


def fit_of(title):
    """The option text without the finish: screen size and trims."""
    t = re.sub(r"\b(glossy|matte|clear|frosted)\b", "", title, flags=re.I)
    t = re.sub(r'\s*"?\s*-?inch(?:es)?\b:?', '"', t, flags=re.I)
    t = re.sub(r"\s*[/|]\s*", ", ", t)
    t = re.sub(r'(\d)"\s*(?:-\s*|,\s*)?(?=[A-Z])', r'\1" for ', t)
    t = re.sub(r"Full Screen\s*-\s*", "Full screen for ", t)
    t = re.sub(r"(?:,\s*)+", ", ", t).strip(" ,-")
    t = re.sub(r"\s+", " ", t).replace("Savvy pro", "Savvy Pro").replace("Sharp pro", "Sharp Pro")
    t = re.sub(r"\s+\(O\)", "(O)", t).replace("Full Screen", "Full screen")
    return re.sub(r"\b(AX7|Z8) (?=\1 )", r"\1, ", t)  # commas the store left out


def tokens(text):
    t = re.sub(r"\b(glossy|matte|clear|frosted|inch|full|screen)\b", " ", text.lower())
    return set(re.findall(r"\d+(?:\.\d+)?(?=\D|$)|[a-z0-9+]+(?:\(\w+\))?", t))


def match_rows(rows, variants):
    """Pair each Excel row with a store option. Ties keep the order of both lists."""
    left, out = list(variants), []
    for _, r in rows:
        want, finish = tokens(r.get("Details", "")), finish_of(r.get("Details", ""))

        def score(v):
            have, f = tokens(v["title"]), finish_of(v["title"])
            return (0 if not finish or not f or f == finish else -10) + len(want & have) / (len(want | have) or 1)
        best = max(left, key=score)  # max() returns the first of equals
        left.remove(best)
        out.append(best)
    return out


def parts_of(title):
    """What the guard covers, from the store's product title."""
    bundle = "bundle" in title.lower()
    ac = bool(re.search(r"\bAC\b", title))
    cluster = bool(re.search(r"Instrument Cluster|\bMID\b|Speedometer", title))
    screen = "Infotainment" in title or (not ac and not cluster) or (
        "Touch Screen" in title and (bundle or bool(re.search(r"with AC", title, re.I))))
    return [p for p, on in (("Touch screen", screen), ("Instrument cluster", cluster), ("AC panel", ac)) if on]


def photo(url):
    name = url.split("?")[0].rsplit("/", 1)[-1].rsplit(".", 1)[0]
    return [name + s + ".webp" for s in ("", "--cabin", "--pieces") if (PHOTOS / (name + s + ".webp")).exists()]


def make(kind, handle, rows, catalog, galleries):
    for n, r in rows:
        for col in ("Brand", "Model", "Years", "Price", "Product link"):
            if not r.get(col):
                raise SystemExit(f"{kind} row {n}: '{col}' is empty")
        if not r["Product link"].startswith("https://"):
            raise SystemExit(f"{kind} row {n}: product link must start with https://")
        if not re.fullmatch(r"\d+(\.\d+)?", r["Price"]):
            raise SystemExit(f"{kind} row {n}: price '{r['Price']}' is not a number")
    r = rows[0][1]
    store = catalog.get(handle)
    if store:
        if len(store["variants"]) < len(rows):
            raise SystemExit(f"{handle}: {len(rows)} Excel rows but {len(store['variants'])} store options")
        matched = match_rows(rows, store["variants"])
    else:
        print(f"  no catalog entry for {handle}: shown without an online price or photo")
        matched = [{"title": row.get("Details", ""), "price": None} for _, row in rows]
    title = store["title"] if store else ""
    parts = parts_of(title) if kind == "screen" else ["Full interior"]
    if "(Bundle)" in title and len(parts) == 1:  # only the Tucson one; its photo shows both screens
        parts = ["Touch screen", "Instrument cluster"]
    brand, model = r["Brand"], r["Model"]
    brand = BRANDS.get(brand, brand)
    model = re.sub(r"\s*\((EPB|Hand Brake|Automatic Top)\)", "", model)
    note = re.search(r"\(?\b(EPB|Hand Brake|Automatic Top)\b", r["Model"] + " " + title)
    size = re.match(r'(\d+(?:\.\d+)?")', r.get("Details", ""))
    size = size[1] if size and len(rows) <= 2 and not any(ch.isdigit() for v in matched for ch in v["title"]) else ""
    version = " ".join(w for w in ("N Line" if re.search(r"N[ -]Line", title) else "",
                                   "Plus" if "Hector Plus" in title else "",
                                   "Facelift" if "Facelift" in title and "Facelift" not in model else "") if w)
    images = []
    for url in galleries.get(handle, {}).get("images", []) or [m["url"] for m in (store or {}).get("media", [])]:
        images += photo(url)
    variants = []
    for (_, row), v in zip(rows, matched):
        own = photo(v["media"][0]["url"])[:1] if v.get("media") else []
        images += own
        variants.append({"finish": finish_of(v["title"]) if kind == "screen" else "",
                         "fit": fit_of(v["title"]) if kind == "screen" else "",
                         "price": round(float(row["Price"])),
                         "online": v["price"]["amount"] // 100 if v.get("price") else None,
                         "image": own[0] if own else None})
    name = " ".join(x for x in (brand, model, version) if x)
    if kind == "ppf":
        what = "full interior PPF kit"
    elif len(parts) > 1:
        what = "combo screen guard"
    else:
        what = parts[0].lower().replace("ac ", "AC ") + " guard"
    return {"slug": slug(handle), "kind": kind, "brand": brand, "brandSlug": slug(brand), "model": model,
            "modelSlug": slug(model), "years": r["Years"], "name": name, "size": size, "what": what, "parts": parts,
            "note": {"EPB": "Electronic parking brake", "Hand Brake": "Hand brake",
                     "Automatic Top": "Automatic top model"}.get(note[1], "") if note else "",
            "link": r["Product link"], "checked": CHECKED, "images": list(dict.fromkeys(images)), "variants": variants}


def selfcheck():
    assert fit_of('8"inch - HTK / HTK+ / Glossy') == '8" for HTK, HTK+', fit_of('8"inch - HTK / HTK+ / Glossy')
    assert parts_of("Hyundai Tucson Instrument Cluster MID Touch Screen Guard") == ["Instrument cluster"]
    assert parts_of("Kia Sonet AC Vent Screen Guard") == ["AC panel"]
    assert len(parts_of('Kia Sonet Touch Screen Guard Bundle ( 10.25"inch + MID + AC)')) == 3
    vs = [{"title": t} for t in ("Glossy / 10.25inch - Luxury", "Glossy / 8inch - Prestige",
                                 "Matte / 10.25inch - Luxury", "Matte / 8inch - Prestige")]
    rows = [(0, {"Details": d}) for d in ('10.25" · Luxury', '10.25" · Luxury', '8" · Prestige', '8" · Prestige')]
    assert [v["title"][:9] for v in match_rows(rows, vs)] == ["Glossy / ", "Matte / 1", "Glossy / ", "Matte / 8"]


def main():
    selfcheck()
    catalog = json.loads((ROOT / "tools/ucp_catalog.json").read_text())
    g = ROOT / "tools/galleries.json"
    galleries = json.loads(g.read_text()) if g.exists() else {}
    products = []
    for kind, pattern in (("screen", "Screen Guards*.xlsx"), ("ppf", "Interior PPF*.xlsx")):
        files = [f for f in ROOT.glob(pattern) if not f.name.startswith("~$")]
        if not files:
            raise SystemExit(f"No file matching '{pattern}'")
        newest = max(files, key=lambda f: f.stat().st_mtime)
        print(f"reading {newest.name}")
        groups = {}
        for n, r in read_sheet(newest):
            groups.setdefault(r["Product link"].rstrip("/").rsplit("/", 1)[-1], []).append((n, r))
        products += [make(kind, h, rows, catalog, galleries) for h, rows in groups.items()]
    assert len({p["slug"] for p in products}) == len(products), "two products share a page address"
    for p in products:
        for v in p["variants"]:
            if v["online"] and v["price"] >= v["online"]:
                print(f"  not cheaper than online: {p['name']} {p['what']} {v['finish']} - ours {v['price']}, online {v['online']}")
    (ROOT / "data").mkdir(exist_ok=True)
    combos = {p["slug"]: len(p["parts"]) for p in products if p["model"] in ("Tucson", "Alcazar")}
    cars = json.loads((ROOT / "data/cars.json").read_text())
    for p in products:
        if f"{p['brandSlug']}--{p['modelSlug']}" not in cars:
            print(f"  no car picture for {p['brand']} {p['model']}")
    assert combos["hyundai-tucson-2023-screen-protector"] == 2 and max(combos.values()) == 3, combos
    (ROOT / "data/products.json").write_text(json.dumps(products, ensure_ascii=False, indent=1) + "\n")
    print(f"{len(products)} products, {sum(len(p['variants']) for p in products)} options, "
          f"{sum(not p['images'] for p in products)} without a photo")


if __name__ == "__main__":
    main()
