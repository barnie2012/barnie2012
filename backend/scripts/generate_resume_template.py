from pathlib import Path

from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.shared import Cm, Pt, RGBColor

TEMPLATE_PATH = (
    Path(__file__).resolve().parent.parent
    / "storage"
    / "templates"
    / "resume_template_times.docx"
)

BASE_SPACING = Pt(5.6)
HEADER_SPACING = Pt(6)
SECTION_SPACING = Pt(10)
LEFT_INDENT_CM = 0.5


def configure_styles(doc: Document) -> None:
    normal = doc.styles["Normal"]
    normal.font.name = "Times New Roman"
    normal.font.size = Pt(11)
    normal.font.color.rgb = RGBColor(0, 0, 0)
    normal.paragraph_format.space_after = BASE_SPACING
    normal.paragraph_format.space_before = Pt(0)
    normal.paragraph_format.line_spacing = 1.15

    heading1 = doc.styles["Heading 1"]
    heading1.font.name = "Times New Roman"
    heading1.font.size = Pt(22)
    heading1.font.bold = True
    heading1.font.color.rgb = RGBColor(0, 0, 0)
    heading1.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.CENTER
    heading1.paragraph_format.space_after = HEADER_SPACING

    heading2 = doc.styles["Heading 2"]
    heading2.font.name = "Times New Roman"
    heading2.font.size = Pt(12)
    heading2.font.bold = True
    heading2.font.color.rgb = RGBColor(0, 0, 0)
    heading2.paragraph_format.space_before = SECTION_SPACING
    heading2.paragraph_format.space_after = Pt(2)


def add_centered_paragraph(doc: Document, text: str, size: Pt | None = None, bold: bool = False) -> None:
    paragraph = doc.add_paragraph()
    paragraph.alignment = WD_ALIGN_PARAGRAPH.CENTER
    paragraph.paragraph_format.space_after = HEADER_SPACING
    run = paragraph.add_run(text)
    run.bold = bold
    if size is not None:
        run.font.size = size
    run.font.name = "Times New Roman"
    run.font.color.rgb = RGBColor(0, 0, 0)


def add_section_heading(doc: Document, text: str) -> None:
    paragraph = doc.add_paragraph(text.upper(), style="Heading 2")
    paragraph.alignment = WD_ALIGN_PARAGRAPH.LEFT


def add_paragraph_with_text(
    doc: Document,
    text: str,
    *,
    bold: bool = False,
    italic: bool = False,
    space_after: Pt | None = None,
    left_indent: float | None = None,
    alignment: int | None = None,
) -> None:
    paragraph = doc.add_paragraph()
    if space_after is not None:
        paragraph.paragraph_format.space_after = space_after
    if left_indent is not None:
        paragraph.paragraph_format.left_indent = Cm(left_indent)
    if alignment is not None:
        paragraph.alignment = alignment
    run = paragraph.add_run(text)
    run.bold = bold
    run.italic = italic
    run.font.name = "Times New Roman"
    run.font.color.rgb = RGBColor(0, 0, 0)


def add_summary_block(doc: Document) -> None:
    opener = doc.add_paragraph("{{#Summary}}")
    opener.paragraph_format.space_after = Pt(0)
    add_paragraph_with_text(
        doc,
        "{{.}}",
        space_after=BASE_SPACING,
        alignment=WD_ALIGN_PARAGRAPH.JUSTIFY,
    )
    closer = doc.add_paragraph("{{/Summary}}")
    closer.paragraph_format.space_after = BASE_SPACING


def add_skill_block(doc: Document) -> None:
    opener = doc.add_paragraph("{{#Skills}}")
    opener.paragraph_format.space_after = Pt(0)
    bullet = doc.add_paragraph()
    bullet.paragraph_format.left_indent = Cm(LEFT_INDENT_CM)
    bullet.paragraph_format.space_after = BASE_SPACING
    bullet.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.LEFT
    bullet.add_run("• ")
    label = bullet.add_run("{{Label}}: ")
    label.bold = True
    label.font.name = "Times New Roman"
    items = bullet.add_run("{{Items}}")
    items.font.name = "Times New Roman"
    closer = doc.add_paragraph("{{/Skills}}")
    closer.paragraph_format.space_after = BASE_SPACING


def add_experience_block(doc: Document) -> None:
    opener = doc.add_paragraph("{{#Experience}}")
    opener.paragraph_format.space_after = Pt(0)

    header = doc.add_paragraph()
    header.paragraph_format.space_after = Pt(3)
    title = header.add_run("{{Title}} — {{Company}}"); title.bold = True; title.font.name = "Times New Roman"
    header.add_run(" ({{Location}})").font.name = "Times New Roman"
    header.add_run().add_break()
    dates = header.add_run("{{Dates}}")
    dates.italic = True
    dates.font.name = "Times New Roman"

    highlights_open = doc.add_paragraph("{{#Highlights}}")
    highlights_open.paragraph_format.space_after = Pt(0)
    bullet = doc.add_paragraph()
    bullet.paragraph_format.left_indent = Cm(LEFT_INDENT_CM)
    bullet.paragraph_format.space_after = BASE_SPACING
    bullet.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    bullet.add_run("• ")
    bullet.add_run("{{.}}").font.name = "Times New Roman"
    highlights_close = doc.add_paragraph("{{/Highlights}}")
    highlights_close.paragraph_format.space_after = Pt(4)

    closer = doc.add_paragraph("{{/Experience}}")
    closer.paragraph_format.space_after = BASE_SPACING


def add_education_block(doc: Document) -> None:
    opener = doc.add_paragraph("{{#Education}}")
    opener.paragraph_format.space_after = Pt(0)
    paragraph = doc.add_paragraph()
    paragraph.paragraph_format.left_indent = Cm(LEFT_INDENT_CM)
    paragraph.paragraph_format.space_after = BASE_SPACING
    paragraph.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.LEFT
    paragraph.add_run("• ")
    paragraph.add_run("{{Degree}} — {{Institution}}").font.name = "Times New Roman"
    paragraph.add_run().add_break()
    dates = paragraph.add_run("{{Dates}}")
    dates.italic = True
    dates.font.name = "Times New Roman"
    closer = doc.add_paragraph("{{/Education}}")
    closer.paragraph_format.space_after = BASE_SPACING


def add_certifications_block(doc: Document) -> None:
    opener = doc.add_paragraph("{{#Certifications}}")
    opener.paragraph_format.space_after = Pt(0)
    paragraph = doc.add_paragraph()
    paragraph.paragraph_format.left_indent = Cm(LEFT_INDENT_CM)
    paragraph.paragraph_format.space_after = BASE_SPACING
    paragraph.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.LEFT
    paragraph.add_run("• ")
    paragraph.add_run("{{Name}} — {{Issuer}} ({{Year}})").font.name = "Times New Roman"
    closer = doc.add_paragraph("{{/Certifications}}")
    closer.paragraph_format.space_after = BASE_SPACING


def add_coursework_block(doc: Document) -> None:
    opener = doc.add_paragraph("{{#Coursework}}")
    opener.paragraph_format.space_after = Pt(0)
    paragraph = doc.add_paragraph()
    paragraph.paragraph_format.left_indent = Cm(LEFT_INDENT_CM)
    paragraph.paragraph_format.space_after = BASE_SPACING
    paragraph.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.LEFT
    paragraph.add_run("• ")
    paragraph.add_run("{{Title}} — {{Provider}}").font.name = "Times New Roman"
    paragraph.add_run().add_break()
    dates = paragraph.add_run("{{Dates}}")
    dates.italic = True
    dates.font.name = "Times New Roman"
    closer = doc.add_paragraph("{{/Coursework}}")
    closer.paragraph_format.space_after = BASE_SPACING


def add_language_block(doc: Document) -> None:
    opener = doc.add_paragraph("{{#Languages}}")
    opener.paragraph_format.space_after = Pt(0)
    paragraph = doc.add_paragraph()
    paragraph.paragraph_format.left_indent = Cm(LEFT_INDENT_CM)
    paragraph.paragraph_format.space_after = Pt(3)
    paragraph.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.LEFT
    paragraph.add_run("• ")
    paragraph.add_run("{{Language}} — {{Level}}").font.name = "Times New Roman"
    closer = doc.add_paragraph("{{/Languages}}")
    closer.paragraph_format.space_after = BASE_SPACING


def add_simple_list_block(doc: Document, tag: str) -> None:
    opener = doc.add_paragraph(f"{{{{#{tag}}}}}")
    opener.paragraph_format.space_after = Pt(0)
    paragraph = doc.add_paragraph()
    paragraph.paragraph_format.left_indent = Cm(LEFT_INDENT_CM)
    paragraph.paragraph_format.space_after = Pt(3)
    paragraph.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.LEFT
    paragraph.add_run("• ")
    paragraph.add_run("{{.}}").font.name = "Times New Roman"
    closer = doc.add_paragraph(f"{{{{/{tag}}}}}")
    closer.paragraph_format.space_after = BASE_SPACING


def build_template() -> None:
    doc = Document()
    configure_styles(doc)

    add_centered_paragraph(doc, "{{FullName}}", size=Pt(22), bold=True)
    add_centered_paragraph(doc, "{{TitleLine}}", size=Pt(11))
    add_centered_paragraph(
        doc,
        "{{Location}}   |   {{Phone}}   |   {{Email}}   |   {{LinkedIn}}",
        size=Pt(11),
    )

    add_paragraph_with_text(
        doc,
        "{{GitHubLine}}",
        alignment=WD_ALIGN_PARAGRAPH.CENTER,
        space_after=HEADER_SPACING,
    )

    add_section_heading(doc, "Summary")
    add_summary_block(doc)

    add_section_heading(doc, "Skills")
    add_skill_block(doc)

    add_section_heading(doc, "Work Experience")
    add_experience_block(doc)

    add_section_heading(doc, "Education")
    add_education_block(doc)

    add_section_heading(doc, "Courses & Certifications")
    add_certifications_block(doc)

    add_section_heading(doc, "Additional Coursework")
    add_coursework_block(doc)

    doc.add_page_break()

    add_section_heading(doc, "Additional Information")

    add_paragraph_with_text(doc, "Languages:", bold=True, space_after=Pt(3))
    add_language_block(doc)

    add_paragraph_with_text(doc, "Interests:", bold=True, space_after=Pt(3))
    add_simple_list_block(doc, "Interests")

    TEMPLATE_PATH.parent.mkdir(parents=True, exist_ok=True)
    doc.save(TEMPLATE_PATH)
    print(f"Template saved to {TEMPLATE_PATH}")


if __name__ == "__main__":
    build_template()
