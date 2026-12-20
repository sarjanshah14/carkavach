"""Write "CarKavach Price List (updated).xlsx" from data/products.json, so there is always an Excel that matches the website.

Runs by itself after every `npm run products`. It is a copy of the website, not a source: edits made in it change nothing.
Standard library only.
"""
import json
import zipfile
from datetime import date
from pathlib import Path
from xml.sax.saxutils import escape, quoteattr

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "CarKavach Price List (updated).xlsx"  # must not match the list names build_products.py reads
MAIN = "http://schemas.openxmlformats.org/spreadsheetml/2006/main"
REL = "http://schemas.openxmlformats.org/officeDocument/2006/relationships"
PKG = "http://schemas.openxmlformats.org/package/2006"
HEAD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
TEXT, HEADER, RUPEES, LINK = range(4)
STYLES = f'''{HEAD}<styleSheet xmlns="{MAIN}"><numFmts count="1"><numFmt numFmtId="164" formatCode="&quot;₹&quot;#,##0"/></numFmts>
<fonts count="3"><font><sz val="11"/><name val="Arial"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Arial"/></font><font><u/><sz val="11"/><color rgb="FF0563C1"/><name val="Arial"/></font></fonts>
<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF16181B"/></patternFill></fill></fills>
<borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs>
<cellXfs count="4"><xf fontId="0"/><xf fontId="1" fillId="2" applyFont="1" applyFill="1"/><xf fontId="0" numFmtId="164" applyNumberFormat="1"/><xf fontId="2" applyFont="1"/></cellXfs></styleSheet>'''


def rows_of(products, kind):
    """One row per option: the price columns are always followed by the saving and the link."""
    for p in products:
        if p["kind"] != kind:
            continue
        car = [p["brand"], p["name"].removeprefix(p["brand"]).strip(), p["years"]]
        for v in p["variants"]:
            what = [", ".join(p["parts"]), v["fit"] or p["size"], v["finish"]] if kind == "screen" else [p["note"]]
            yield car + what, v["price"], v["online"], p["link"]


def sheet(heads, widths, rows):
    """The sheet and its links. The saving is a formula, stored with its value so every viewer can show it."""
    n = len(heads)
    col = [chr(65 + i) for i in range(n)]
    text = lambda ref, s, style=TEXT: f'<c r="{ref}" s="{style}" t="inlineStr"><is><t xml:space="preserve">{escape(s)}</t></is></c>' if s else ""
    number = lambda ref, x, f="": f'<c r="{ref}" s="{RUPEES}">{f and f"<f>{f}</f>"}<v>{x}</v></c>' if x is not None else ""
    out, links = ["".join(text(f"{c}1", h, HEADER) for c, h in zip(col, heads))], []
    ours, online, saving, link = col[-4:]
    for r, (words, price, web, url) in enumerate(rows, 2):
        links.append(url)
        out.append("".join(text(f"{c}{r}", w) for c, w in zip(col, words)) + number(f"{ours}{r}", price) + number(f"{online}{r}", web)
                   + (number(f"{saving}{r}", web - price, f"{online}{r}-{ours}{r}") if web is not None else "") + text(f"{link}{r}", url, LINK))
    area = f"A1:{link}{len(out)}"
    xml = (f'{HEAD}<worksheet xmlns="{MAIN}" xmlns:r="{REL}"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>'
           + "<cols>" + "".join(f'<col min="{i}" max="{i}" width="{w}" customWidth="1"/>' for i, w in enumerate(widths, 1)) + "</cols><sheetData>"
           + "".join(f'<row r="{i}">{cells}</row>' for i, cells in enumerate(out, 1)) + f'</sheetData><autoFilter ref="{area}"/><hyperlinks>'
           + "".join(f'<hyperlink ref="{link}{i}" r:id="rId{i}"/>' for i in range(2, len(links) + 2)) + "</hyperlinks></worksheet>")
    rels = f'{HEAD}<Relationships xmlns="{PKG}/relationships">' + "".join(
        f'<Relationship Id="rId{i}" Type="{REL}/hyperlink" Target={quoteattr(u)} TargetMode="External"/>' for i, u in enumerate(links, 2)) + "</Relationships>"
    return xml, rels


def main():
    products = json.loads((ROOT / "data/products.json").read_text())
    day = date.fromisoformat(max(p["checked"] for p in products))
    prices = ["Our price", f"Online price ({day.day} {day:%b %Y})", "Customer saves", "Product link"]
    pages = [("Screen guards", ["Company", "Car", "Years", "Covers", "Size / version", "Finish"] + prices, [16, 28, 13, 42, 66, 10, 12, 28, 17, 70], "screen"),
             ("Interior PPF", ["Company", "Car", "Years", "Note"] + prices, [16, 28, 13, 26, 12, 28, 17, 70], "ppf")]
    ids = range(1, len(pages) + 1)
    part = '<Override PartName="/xl/{}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.{}+xml"/>'
    with zipfile.ZipFile(OUT, "w", zipfile.ZIP_DEFLATED) as z:
        z.writestr("[Content_Types].xml", f'{HEAD}<Types xmlns="{PKG}/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
                   + part.format("workbook", "sheet.main") + part.format("styles", "styles") + "".join(part.format(f"worksheets/sheet{i}", "worksheet") for i in ids) + "</Types>")
        z.writestr("_rels/.rels", f'{HEAD}<Relationships xmlns="{PKG}/relationships"><Relationship Id="rId1" Type="{REL}/officeDocument" Target="xl/workbook.xml"/></Relationships>')
        z.writestr("xl/workbook.xml", f'{HEAD}<workbook xmlns="{MAIN}" xmlns:r="{REL}"><sheets>' + "".join(f'<sheet name="{p[0]}" sheetId="{i}" r:id="rId{i}"/>' for i, p in zip(ids, pages)) + "</sheets></workbook>")
        z.writestr("xl/_rels/workbook.xml.rels", f'{HEAD}<Relationships xmlns="{PKG}/relationships">' + "".join(f'<Relationship Id="rId{i}" Type="{REL}/worksheet" Target="worksheets/sheet{i}.xml"/>' for i in ids)
                   + f'<Relationship Id="rId{len(pages) + 1}" Type="{REL}/styles" Target="styles.xml"/></Relationships>')
        z.writestr("xl/styles.xml", STYLES)
        for i, (_, heads, widths, kind) in zip(ids, pages):
            xml, rels = sheet(heads, widths, rows_of(products, kind))
            z.writestr(f"xl/worksheets/sheet{i}.xml", xml)
            z.writestr(f"xl/worksheets/_rels/sheet{i}.xml.rels", rels)
    print(f"wrote {OUT.name}")


if __name__ == "__main__":
    main()
