from __future__ import annotations

import argparse
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile

from lxml import etree

W_NS = "http://schemas.openxmlformats.org/wordprocessingml/2006/main"
W = f"{{{W_NS}}}"
FIELD_TAGS = {f"{W}fldChar", f"{W}instrText"}
CUSTOM_XML_REL = "http://schemas.openxmlformats.org/officeDocument/2006/relationships/customXml"


def wrap_direct_field_nodes(root: etree._Element) -> int:
    fixed = 0

    for paragraph in root.xpath(".//w:p", namespaces={"w": W_NS}):
        children = list(paragraph)
        for index, child in enumerate(children):
            if child.tag not in FIELD_TAGS:
                continue

            run = etree.Element(f"{W}r")
            paragraph.remove(child)
            run.append(child)
            paragraph.insert(index, run)
            fixed += 1

    return fixed


def paragraph_text(paragraph: etree._Element) -> str:
    return "".join(node.text or "" for node in paragraph.xpath(".//w:t", namespaces={"w": W_NS})).strip()


def extract_headings(root: etree._Element) -> list[tuple[int, str]]:
    headings: list[tuple[int, str]] = []

    for paragraph in root.xpath(".//w:p", namespaces={"w": W_NS}):
        style = paragraph.find(f"./{W}pPr/{W}pStyle")
        if style is None:
            continue

        style_value = style.get(f"{W}val")
        if style_value not in {"Heading1", "Heading2"}:
            continue

        text = paragraph_text(paragraph)
        if text:
            headings.append((1 if style_value == "Heading1" else 2, text))

    return headings


def make_toc_paragraph(text: str, level: int) -> etree._Element:
    paragraph = etree.Element(f"{W}p")
    p_pr = etree.SubElement(paragraph, f"{W}pPr")
    etree.SubElement(p_pr, f"{W}spacing", attrib={f"{W}before": "0", f"{W}after": "60", f"{W}line": "360", f"{W}lineRule": "auto"})
    etree.SubElement(
        p_pr,
        f"{W}ind",
        attrib={f"{W}left": "0" if level == 1 else "360"},
    )
    etree.SubElement(p_pr, f"{W}jc", attrib={f"{W}val": "left"})

    run = etree.SubElement(paragraph, f"{W}r")
    run_pr = etree.SubElement(run, f"{W}rPr")
    etree.SubElement(run_pr, f"{W}rFonts", attrib={f"{W}ascii": "Arial", f"{W}hAnsi": "Arial"})
    etree.SubElement(run_pr, f"{W}b", attrib={f"{W}val": "0"})
    etree.SubElement(run_pr, f"{W}sz", attrib={f"{W}val": "22"})
    text_node = etree.SubElement(run, f"{W}t")
    text_node.text = text

    return paragraph


def replace_toc_with_static_entries(root: etree._Element) -> int:
    headings = extract_headings(root)
    if not headings:
        return 0

    toc_instr = root.xpath(".//w:instrText[contains(., 'TOC')]", namespaces={"w": W_NS})
    if not toc_instr:
        return 0

    toc_paragraph = toc_instr[0]
    while toc_paragraph is not None and toc_paragraph.tag != f"{W}p":
        toc_paragraph = toc_paragraph.getparent()

    if toc_paragraph is None or toc_paragraph.getparent() is None:
        return 0

    parent = toc_paragraph.getparent()
    index = parent.index(toc_paragraph)
    parent.remove(toc_paragraph)

    for offset, (level, text) in enumerate(headings):
        parent.insert(index + offset, make_toc_paragraph(text, level))

    return len(headings)


def normalize_footer_page_field(root: etree._Element) -> int:
    paragraph = root.find(f".//{W}p")
    if paragraph is None:
        paragraph = etree.SubElement(root, f"{W}p")

    p_pr = paragraph.find(f"./{W}pPr")
    if p_pr is None:
        p_pr = etree.SubElement(paragraph, f"{W}pPr")

    if p_pr.find(f"./{W}jc") is None:
        etree.SubElement(p_pr, f"{W}jc", attrib={f"{W}val": "center"})

    for child in list(paragraph):
        if child is not p_pr:
            paragraph.remove(child)

    field = etree.SubElement(paragraph, f"{W}fldSimple", attrib={f"{W}instr": " PAGE "})
    run = etree.SubElement(field, f"{W}r")
    run_pr = etree.SubElement(run, f"{W}rPr")
    etree.SubElement(run_pr, f"{W}rFonts", attrib={f"{W}ascii": "Arial", f"{W}hAnsi": "Arial"})
    etree.SubElement(run_pr, f"{W}sz", attrib={f"{W}val": "22"})
    text_node = etree.SubElement(run, f"{W}t")
    text_node.text = "1"

    return 1


def remove_custom_xml_relationship(root: etree._Element) -> int:
    removed = 0
    for rel in list(root):
        if rel.get("Type") == CUSTOM_XML_REL:
            root.remove(rel)
            removed += 1
    return removed


def remove_custom_xml_content_types(root: etree._Element) -> int:
    removed = 0
    for override in list(root):
        if override.get("PartName", "").startswith("/customXml/"):
            root.remove(override)
            removed += 1
    return removed


def repair_docx(source: Path, output: Path) -> list[tuple[str, int]]:
    changes: list[tuple[str, int]] = []

    with ZipFile(source) as src_zip, ZipFile(output, "w", compression=ZIP_DEFLATED) as out_zip:
        for info in src_zip.infolist():
            if info.filename.startswith("customXml/"):
                continue

            data = src_zip.read(info.filename)

            if info.filename == "word/document.xml":
                root = etree.fromstring(data)
                fixed = wrap_direct_field_nodes(root)
                static_entries = replace_toc_with_static_entries(root)
                data = etree.tostring(
                    root,
                    encoding="UTF-8",
                    xml_declaration=True,
                    standalone=True,
                )
                if fixed:
                    changes.append((f"{info.filename} (field nodes)", fixed))
                if static_entries:
                    changes.append((f"{info.filename} (static TOC entries)", static_entries))

            elif info.filename == "word/footer3.xml":
                root = etree.fromstring(data)
                fixed = wrap_direct_field_nodes(root)
                normalized = normalize_footer_page_field(root)
                data = etree.tostring(
                    root,
                    encoding="UTF-8",
                    xml_declaration=True,
                    standalone=True,
                )
                if fixed:
                    changes.append((f"{info.filename} (field nodes)", fixed))
                if normalized:
                    changes.append((f"{info.filename} (normalized footer field)", normalized))

            elif info.filename == "word/_rels/document.xml.rels":
                root = etree.fromstring(data)
                removed = remove_custom_xml_relationship(root)
                data = etree.tostring(
                    root,
                    encoding="UTF-8",
                    xml_declaration=True,
                    standalone=True,
                )
                if removed:
                    changes.append((f"{info.filename} (customXml relationships removed)", removed))

            elif info.filename == "[Content_Types].xml":
                root = etree.fromstring(data)
                removed = remove_custom_xml_content_types(root)
                data = etree.tostring(
                    root,
                    encoding="UTF-8",
                    xml_declaration=True,
                    standalone=True,
                )
                if removed:
                    changes.append((f"{info.filename} (customXml content types removed)", removed))

            elif info.filename.startswith("word/") and info.filename.endswith(".xml"):
                root = etree.fromstring(data)
                fixed = wrap_direct_field_nodes(root)
                if fixed:
                    data = etree.tostring(
                        root,
                        encoding="UTF-8",
                        xml_declaration=True,
                        standalone=True,
                    )
                    changes.append((f"{info.filename} (field nodes)", fixed))

            out_zip.writestr(info, data)

    return changes


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Repair malformed DOCX field nodes so Microsoft Word opens the file cleanly."
    )
    parser.add_argument("source", type=Path, help="Path to the source .docx file")
    parser.add_argument(
        "-o",
        "--output",
        type=Path,
        help="Path for the repaired .docx file. Defaults to '<name>_Compatible.docx' in the current folder.",
    )
    return parser.parse_args()


def main() -> int:
    args = parse_args()
    source = args.source.expanduser().resolve()

    if not source.exists():
        raise SystemExit(f"Source file not found: {source}")

    output = args.output.expanduser().resolve() if args.output else Path.cwd() / f"{source.stem}_Compatible{source.suffix}"
    output.parent.mkdir(parents=True, exist_ok=True)

    changes = repair_docx(source, output)

    print(f"Source: {source}")
    print(f"Output: {output}")

    if not changes:
        print("No malformed field nodes were found.")
        return 0

    for filename, fixed in changes:
        print(f"Fixed {fixed} field node(s) in {filename}")

    print("Repair completed.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
