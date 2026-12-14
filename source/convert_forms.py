#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Chuyển 63 biểu mẫu Word (.docx) sang HTML trung thực để xem trong webapp.

Đọc trực tiếp word/document.xml (+ styles.xml, rels, footer) bằng lxml:
đoạn văn (kiểu, căn lề, đậm/nghiêng/gạch chân, cỡ chữ, màu), bảng (lưới cột
theo tblGrid, gridSpan/vMerge, shading ô, căn dọc), ảnh nhúng (logo/ảnh mẫu)
dạng data URI, footer có chữ. Không tóm tắt, không bịa nội dung: mọi chữ
trong file gốc đều xuất hiện trong HTML (kiểm chứng bằng --verify).

Đầu ra: assets/forms-html/<tên-file>.html (fragment, tải lười khi bấm Xem)
và assets/forms-html/manifest.json (số bảng/hàng/ô/chữ để đối chiếu).

Dùng: python3 source/convert_forms.py [--src assets/forms] [--out assets/forms-html] [--verify]
"""
import argparse
import base64
import html
import json
import re
import sys
import zipfile
from pathlib import Path

from lxml import etree

W = "http://schemas.openxmlformats.org/wordprocessingml/2006/main"
R = "http://schemas.openxmlformats.org/officeDocument/2006/relationships"
A = "http://schemas.openxmlformats.org/drawingml/2006/main"
WP = "http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"
NS = {"w": W, "r": R, "a": A, "wp": WP}


def q(tag):
    p, t = tag.split(":")
    return "{%s}%s" % (NS[p], t)


def esc(s):
    return html.escape(s or "", quote=True)


class Docx:
    def __init__(self, path):
        self.path = Path(path)
        self.z = zipfile.ZipFile(path)
        self.root = etree.fromstring(self.z.read("word/document.xml"))
        self.rels = {}
        try:
            rels = etree.fromstring(self.z.read("word/_rels/document.xml.rels"))
            for rel in rels:
                self.rels[rel.get("Id")] = rel.get("Target")
        except KeyError:
            pass
        self.styles = {}
        self.doc_defaults = {}
        try:
            self._parse_styles(etree.fromstring(self.z.read("word/styles.xml")))
        except KeyError:
            pass
        self.stats = {"tables": 0, "rows": 0, "cells": 0, "paragraphs": 0,
                      "images": 0, "text_chars": 0}

    def _parse_styles(self, root):
        dd = root.find("w:docDefaults/w:rPrDefault/w:rPr", NS)
        if dd is not None:
            self.doc_defaults = self._rpr(dd)
        for st in root.findall("w:style", NS):
            sid = st.get(q("w:styleId"))
            if not sid:
                continue
            based = st.find("w:basedOn", NS)
            self.styles[sid] = {
                "type": st.get(q("w:type")),
                "basedOn": based.get(q("w:val")) if based is not None else None,
                "rPr": self._rpr(st.find("w:rPr", NS)),
                "pPr": self._ppr(st.find("w:pPr", NS)),
            }

    def style_chain(self, sid):
        chain, seen = [], set()
        while sid and sid in self.styles and sid not in seen:
            seen.add(sid)
            chain.append(self.styles[sid])
            sid = self.styles[sid]["basedOn"]
        return list(reversed(chain))

    def _rpr(self, rpr):
        out = {}
        if rpr is None:
            return out
        def has(tag):
            el = rpr.find("w:" + tag, NS)
            if el is None:
                return None
            v = el.get(q("w:val"))
            return v not in ("false", "0", "off", "none")
        for tag, key in (("b", "bold"), ("i", "italic"), ("caps", "caps")):
            v = has(tag)
            if v is not None:
                out[key] = v
        u = rpr.find("w:u", NS)
        if u is not None:
            out["underline"] = u.get(q("w:val")) != "none"
        sz = rpr.find("w:sz", NS)
        if sz is not None and sz.get(q("w:val")):
            out["size_pt"] = int(sz.get(q("w:val"))) / 2.0
        color = rpr.find("w:color", NS)
        if color is not None:
            v = color.get(q("w:val"))
            if v and v != "auto":
                out["color"] = v
        fonts = rpr.find("w:rFonts", NS)
        if fonts is not None:
            f = fonts.get(q("w:ascii")) or fonts.get(q("w:hAnsi"))
            if f:
                out["font"] = f
        shd = rpr.find("w:shd", NS)
        if shd is not None and shd.get(q("w:fill")) not in (None, "auto"):
            out["shading"] = shd.get(q("w:fill"))
        return out

    def _ppr(self, ppr):
        out = {}
        if ppr is None:
            return out
        jc = ppr.find("w:jc", NS)
        if jc is not None:
            out["align"] = jc.get(q("w:val"))
        ind = ppr.find("w:ind", NS)
        if ind is not None:
            for attr, key in (("left", "indent_left"), ("firstLine", "indent_first"),
                              ("hanging", "indent_hanging")):
                v = ind.get(q("w:" + attr))
                if v:
                    out[key] = int(v) / 20.0  # twips -> pt
        sp = ppr.find("w:spacing", NS)
        if sp is not None:
            for attr, key in (("before", "space_before"), ("after", "space_after")):
                v = sp.get(q("w:" + attr))
                if v:
                    out[key] = int(v) / 20.0
            line = sp.get(q("w:line"))
            if line:
                out["line"] = int(line) / 240.0
        shd = ppr.find("w:shd", NS)
        if shd is not None and shd.get(q("w:fill")) not in (None, "auto"):
            out["shading"] = shd.get(q("w:fill"))
        return out

    # ---------- runs ----------
    def run_html(self, r, para_style_rpr):
        rpr_el = r.find("w:rPr", NS)
        style_id = None
        if rpr_el is not None:
            rs = rpr_el.find("w:rStyle", NS)
            if rs is not None:
                style_id = rs.get(q("w:val"))
        props = dict(self.doc_defaults)
        props.update(para_style_rpr)
        for st in self.style_chain(style_id):
            props.update(st["rPr"])
        props.update(self._rpr(rpr_el))
        parts = []
        for child in r:
            tag = etree.QName(child).localname
            if tag == "t":
                parts.append(esc(child.text or ""))
                self.stats["text_chars"] += len(child.text or "")
            elif tag == "tab":
                parts.append('<span class="fx-tab"></span>')
            elif tag == "br":
                if child.get(q("w:type")) == "page":
                    parts.append('<span class="fx-pagebreak">— hết trang —</span>')
                else:
                    parts.append("<br>")
            elif tag == "cr":
                parts.append("<br>")
            elif tag == "drawing":
                parts.append(self.drawing_html(child))
            elif tag == "noBreakHyphen":
                parts.append("‑")
            elif tag == "softHyphen":
                parts.append("&shy;")
        inner = "".join(parts)
        if not inner:
            return ""
        css = []
        if props.get("bold"):
            css.append("font-weight:700")
        if props.get("italic"):
            css.append("font-style:italic")
        if props.get("underline"):
            css.append("text-decoration:underline")
        if props.get("caps"):
            css.append("text-transform:uppercase")
        if props.get("size_pt"):
            css.append("font-size:%.1fpt" % props["size_pt"])
        if props.get("color"):
            css.append("color:#" + props["color"])
        if props.get("font"):
            css.append("font-family:'%s',serif" % props["font"].replace("'", ""))
        if props.get("shading"):
            css.append("background:#" + props["shading"])
        if css:
            return '<span style="%s">%s</span>' % (";".join(css), inner)
        return inner

    def drawing_html(self, drawing):
        blip = drawing.find(".//a:blip", NS)
        if blip is None:
            return ""
        rid = blip.get(q("r:embed"))
        target = self.rels.get(rid, "")
        if not target:
            return ""
        name = "word/" + target.lstrip("/").replace("word/", "", 1) \
            if not target.startswith("word/") else target
        try:
            data = self.z.read(name)
        except KeyError:
            try:
                data = self.z.read("word/" + target)
            except KeyError:
                return ""
        ext = name.rsplit(".", 1)[-1].lower()
        mime = {"png": "image/png", "jpg": "image/jpeg", "jpeg": "image/jpeg",
                "gif": "image/gif", "bmp": "image/bmp", "emf": "image/emf",
                "wmf": "image/wmf"}.get(ext, "application/octet-stream")
        extent = drawing.find(".//wp:extent", NS)
        style = "max-width:100%;height:auto"
        if extent is not None and extent.get("cx"):
            width_pt = int(extent.get("cx")) / 12700.0  # EMU -> pt
            style = "width:%.0fpt;max-width:100%%;height:auto" % width_pt
        self.stats["images"] += 1
        # Ảnh chụp mẫu gốc có thể >500KB; nén JPEG (giữ nguyên nội dung/hình,
        # tối đa 1600px) để file HTML tải lười nhẹ và đẩy nhánh theo lô được.
        if len(data) > 60000:
            try:
                import io
                from PIL import Image
                im = Image.open(io.BytesIO(data)).convert("RGB")
                if max(im.size) > 1600:
                    im.thumbnail((1600, 1600))
                buf = io.BytesIO()
                im.save(buf, "JPEG", quality=82, optimize=True)
                if buf.tell() < len(data):
                    data, mime = buf.getvalue(), "image/jpeg"
            except Exception:
                pass
        b64 = base64.b64encode(data).decode("ascii")
        return ('<img class="fx-img" alt="Ảnh trong biểu mẫu gốc" '
                'style="%s" src="data:%s;base64,%s">') % (style, mime, b64)

    # ---------- paragraphs ----------
    def para_html(self, p, in_cell=False):
        ppr = p.find("w:pPr", NS)
        style_id = None
        if ppr is not None:
            ps = ppr.find("w:pStyle", NS)
            if ps is not None:
                style_id = ps.get(q("w:val"))
        pprops, rprops = {}, dict(self.doc_defaults)
        for st in self.style_chain(style_id):
            pprops.update(st["pPr"])
            rprops.update(st["rPr"])
        pprops.update(self._ppr(ppr))
        mark_rpr = ppr.find("w:rPr", NS) if ppr is not None else None
        if mark_rpr is not None:
            rprops.update(self._rpr(mark_rpr))
        inner = "".join(self.run_html(r, rprops) for r in p.findall("w:r", NS))
        # hyperlink / smartTag wrappers (không có trong 63 mẫu, giữ phòng hờ)
        for wrap in p.findall("w:hyperlink", NS) + p.findall("w:smartTag", NS):
            inner += "".join(self.run_html(r, rprops) for r in wrap.findall("w:r", NS))
        self.stats["paragraphs"] += 1
        cls = "fx-p"
        if style_id:
            cls += " fx-" + re.sub(r"[^A-Za-z0-9_-]", "", style_id)
        css = []
        align = {"center": "center", "right": "right", "both": "justify",
                 "distribute": "justify"}.get(pprops.get("align"))
        if align:
            css.append("text-align:" + align)
        if pprops.get("indent_left"):
            css.append("margin-left:%.0fpt" % pprops["indent_left"])
        if pprops.get("indent_first"):
            css.append("text-indent:%.0fpt" % pprops["indent_first"])
        if pprops.get("indent_hanging"):
            css.append("text-indent:-%.0fpt;padding-left:%.0fpt"
                       % (pprops["indent_hanging"], pprops["indent_hanging"]))
        if not in_cell:
            if pprops.get("space_before") is not None:
                css.append("margin-top:%.0fpt" % pprops["space_before"])
            if pprops.get("space_after") is not None:
                css.append("margin-bottom:%.0fpt" % pprops["space_after"])
        if pprops.get("line"):
            css.append("line-height:%.2f" % max(1.0, min(2.0, pprops["line"])))
        if pprops.get("shading"):
            css.append("background:#" + pprops["shading"])
        style_attr = ' style="%s"' % ";".join(css) if css else ""
        if not inner.strip():
            inner = "&nbsp;"
        return '<p class="%s"%s>%s</p>' % (cls, style_attr, inner)

    # ---------- tables ----------
    def table_html(self, tbl):
        self.stats["tables"] += 1
        grid = [int(g.get(q("w:w"))) for g in tbl.findall("w:tblGrid/w:gridCol", NS)
                if g.get(q("w:w"))]
        total = sum(grid) or 1
        colgroup = ""
        if grid:
            colgroup = "<colgroup>" + "".join(
                '<col style="width:%.2f%%">' % (w * 100.0 / total) for w in grid
            ) + "</colgroup>"
        rows_html = []
        # vMerge: ô tiếp nối (không có val="restart") phải bỏ, ô restart nhận rowspan
        pending = {}  # col_index -> [row_index_in_rows_html, cell_html_index...] đơn giản: đếm
        row_cells = []  # list of list of dict(cell html parts) để gắn rowspan sau
        for tr in tbl.findall("w:tr", NS):
            self.stats["rows"] += 1
            cells = []
            col = 0
            for tc in tr.findall("w:tc", NS):
                self.stats["cells"] += 1
                tcpr = tc.find("w:tcPr", NS)
                span = 1
                vmerge = None
                shading = None
                valign = None
                if tcpr is not None:
                    gs = tcpr.find("w:gridSpan", NS)
                    if gs is not None and gs.get(q("w:val")):
                        span = int(gs.get(q("w:val")))
                    vm = tcpr.find("w:vMerge", NS)
                    if vm is not None:
                        vmerge = vm.get(q("w:val")) or "continue"
                    shd = tcpr.find("w:shd", NS)
                    if shd is not None and shd.get(q("w:fill")) not in (None, "auto"):
                        shading = shd.get(q("w:fill"))
                    va = tcpr.find("w:vAlign", NS)
                    if va is not None:
                        valign = va.get(q("w:val"))
                if vmerge == "continue":
                    # ô bị merge dọc: không render, tăng rowspan của ô phía trên
                    if col in pending:
                        pending[col]["rowspan"] += 1
                    cells.append(None)
                    col += span
                    continue
                inner = "".join(
                    self.para_html(p, in_cell=True) if etree.QName(p).localname == "p"
                    else self.table_html(p)
                    for p in tc if etree.QName(p).localname in ("p", "tbl"))
                cell = {"inner": inner, "span": span, "shading": shading,
                        "valign": valign, "rowspan": 1}
                cells.append(cell)
                if vmerge == "restart":
                    pending[col] = cell
                elif col in pending:
                    del pending[col]
                col += span
            row_cells.append(cells)
        for cells in row_cells:
            tds = []
            for cell in cells:
                if cell is None:
                    continue
                attrs = ""
                if cell["span"] > 1:
                    attrs += ' colspan="%d"' % cell["span"]
                if cell["rowspan"] > 1:
                    attrs += ' rowspan="%d"' % cell["rowspan"]
                css = []
                if cell["shading"]:
                    css.append("background:#" + cell["shading"])
                if cell["valign"] in ("center", "bottom", "top"):
                    css.append("vertical-align:" + cell["valign"])
                if css:
                    attrs += ' style="%s"' % ";".join(css)
                tds.append("<td%s>%s</td>" % (attrs, cell["inner"] or "&nbsp;"))
            rows_html.append("<tr>" + "".join(tds) + "</tr>")
        return '<div class="fx-tablewrap"><table class="fx-table">%s%s</table></div>' % (
            colgroup, "".join(rows_html))

    def footer_html(self):
        texts = []
        for name in sorted(self.z.namelist()):
            if re.match(r"word/footer\d+\.xml$", name):
                root = etree.fromstring(self.z.read(name))
                paras = [self.para_html(p) for p in root.findall("w:p", NS)
                         if "".join(t.text or "" for t in p.iter(q("w:t"))).strip()]
                texts.extend(paras)
        if not texts:
            return ""
        return '<div class="fx-footer">%s</div>' % "".join(texts)

    def page_size_pt(self):
        sect = self.root.find(".//w:sectPr", NS)
        if sect is not None:
            pg = sect.find("w:pgSz", NS)
            if pg is not None and pg.get(q("w:w")):
                return int(pg.get(q("w:w"))) / 20.0, int(pg.get(q("w:h"))) / 20.0
        return 595.0, 842.0

    def convert(self):
        body = self.root.find("w:body", NS)
        parts = []
        for child in body:
            tag = etree.QName(child).localname
            if tag == "p":
                parts.append(self.para_html(child))
            elif tag == "tbl":
                parts.append(self.table_html(child))
        page_w, page_h = self.page_size_pt()
        orient = "landscape" if page_w > page_h else "portrait"
        return ('<div class="fx-page fx-%s" data-page-w="%.0f" data-page-h="%.0f">%s%s</div>'
                % (orient, page_w, page_h, "".join(parts), self.footer_html()))


def docx_text(path):
    """Toàn văn chữ trong document.xml + footer (chuẩn đối chiếu)."""
    z = zipfile.ZipFile(path)
    texts = []
    for name in ["word/document.xml"] + sorted(
            n for n in z.namelist() if re.match(r"word/footer\d+\.xml$", n)):
        root = etree.fromstring(z.read(name))
        texts.append("".join(t.text or "" for t in root.iter(q("w:t"))))
    return "".join(texts)


def html_text(fragment):
    root = etree.HTML(fragment)
    return "".join(root.itertext()).replace("\xa0", "")


def norm_text(s):
    return re.sub(r"\s+", "", s or "")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--src", default="assets/forms")
    ap.add_argument("--out", default="assets/forms-html")
    ap.add_argument("--verify", action="store_true",
                    help="chỉ đối chiếu HTML đã sinh với docx gốc")
    args = ap.parse_args()
    src, out = Path(args.src), Path(args.out)
    files = sorted(src.glob("*.docx"))
    if not files:
        print("Không thấy .docx trong", src, file=sys.stderr)
        return 1
    out.mkdir(parents=True, exist_ok=True)
    manifest, errors = {}, []
    for f in files:
        html_name = f.stem + ".html"
        try:
            if args.verify:
                fragment = (out / html_name).read_text(encoding="utf-8")
                stats = {}
            else:
                doc = Docx(f)
                fragment = doc.convert()
                stats = dict(doc.stats)
                (out / html_name).write_text(fragment, encoding="utf-8")
            # Đối chiếu: chữ HTML phải chứa toàn bộ chữ docx (chuẩn hoá khoảng trắng)
            want = norm_text(docx_text(f))
            got = norm_text(html_text(fragment))
            missing = 0
            if want not in got:
                # đếm ký tự thiếu theo đa tập để báo cáo
                from collections import Counter
                missing = sum((Counter(want) - Counter(got)).values())
            entry = dict(stats)
            entry.update({"docx": f.name, "html": html_name,
                          "html_bytes": len(fragment.encode("utf-8")),
                          "docx_text_chars": len(want),
                          "missing_chars": missing})
            manifest[f.name] = entry
            if missing:
                errors.append((f.name, missing))
            print("%s tables=%s rows=%s cells=%s paras=%s imgs=%s bytes=%d missing=%d"
                  % (f.name, stats.get("tables"), stats.get("rows"),
                     stats.get("cells"), stats.get("paragraphs"),
                     stats.get("images"), entry["html_bytes"], missing))
        except Exception as e:  # mẫu lỗi: ghi rõ, webapp giữ nút tải Word
            errors.append((f.name, str(e)))
            manifest[f.name] = {"docx": f.name, "error": str(e)}
            print("ERROR", f.name, e, file=sys.stderr)
    if not args.verify:
        (out / "manifest.json").write_text(
            json.dumps(manifest, ensure_ascii=False, indent=1), encoding="utf-8")
    total_tables = sum(v.get("tables", 0) for v in manifest.values())
    total_rows = sum(v.get("rows", 0) for v in manifest.values())
    print("TOTAL files=%d tables=%d rows=%d errors=%d"
          % (len(files), total_tables, total_rows, len(errors)))
    for name, err in errors:
        print("  FAIL", name, err)
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
