import os
import re
from datetime import datetime
from dotenv import load_dotenv
from pydantic import BaseModel, Field
from openai import OpenAI
from PIL import Image as PILImage

from reportlab.lib.pagesizes import letter
from reportlab.lib.units import inch
from reportlab.lib.colors import HexColor
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_CENTER, TA_JUSTIFY, TA_LEFT, TA_RIGHT
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, Image, KeepTogether
)
from reportlab.pdfgen import canvas
MODEL = ""
# ==============================================================================
# 0. ENVIRONMENT SETUP
# ==============================================================================
load_dotenv()
api_key = os.getenv("OPENAI_API_KEY")

if not api_key:
    raise ValueError("OPENAI_API_KEY not found. Please set it in your .env file.")

# ==============================================================================
# 1. DATA MODELS
# ==============================================================================
class SignerBlock(BaseModel):
    name: str = Field(description="Full name, e.g. 'TIFFANY A. HATCHER'")
    rank_branch: str = Field(description="Rank & branch, e.g. 'Maj, USAF'")
    duty_title: str = Field(description="Duty title, e.g. 'Interim Commander, Cadet Squadron 07'")
    org_line: str = Field(description="Institution line, e.g. 'United States Air Force Academy'")
    include_digital_cac_box: bool = Field(default=True, description="True for CAC box, False for wet signature line")

# AI Generation Schema (No signer information)
class SubParagraph(BaseModel):
    id: str = Field(description="Subparagraph marker: 'a.', 'b.', 'c.', etc.")
    title: str = Field(default="", description="Bold topic title (e.g. 'Televisions.', 'Computer Monitors.')")
    text: str = Field(description="Body of the subparagraph")

class ParagraphBlock(BaseModel):
    id: str = Field(description="Paragraph number: '1.', '2.', '3.', etc.")
    title: str = Field(default="", description="Bold uppercase lead-in (e.g. 'PURPOSE:', 'AUTHORIZATIONS:', 'NOTES:')")
    text: str = Field(description="Main paragraph body")
    subparagraphs: list[SubParagraph] = Field(default_factory=list, description="Optional nested subparagraphs")

class MFRBodyContent(BaseModel):
    from_office: str = Field(description="Standard USAF office symbol (e.g., 'USAFA/CW/CS-07/CC')")
    subject: str = Field(description="Concise military subject line in standard casing without trailing punctuation")
    references: list[str] = Field(default_factory=list, description="Governing instructions or policy references cited")
    paragraphs: list[ParagraphBlock] = Field(description="Structured military paragraphs following Tongue & Quill")


# ==============================================================================
# 2. SANITIZATION & OPENAI STRUCTURING ENGINE
# ==============================================================================
TONGUE_AND_QUILL_SYSTEM_PROMPT = """
You are an expert USAF Executive Officer and Technical Writer specializing in AFH 33-337 (The Tongue and Quill).

You will receive an unorganized, unpolished rough draft containing notes, policies, or operational discrepancies.
Transform this input into a formal USAF Memorandum For Record (MFR):

CRITICAL INSTRUCTIONS ON ACRONYMS:
- DO NOT attempt to guess, define, or expand acronyms.
- DO NOT write out what you think an acronym stands for.
- LEAVE ALL ACRONYMS EXACTLY AS WRITTEN in the input (e.g., C1C, C4C, AFCWI, UFAC, Sq/CC, MPF, PCS).

STRUCTURAL RULES:
1. HEADER: Infer the appropriate military FROM office symbol and a concise SUBJECT line.
2. REFERENCES: [OPTIONAL] Identify any regulations or instructions that were cited.
3. PARAGRAPH STRUCTURE:
   - Paragraph 1: PURPOSE: Direct, authoritative statement of what the memo documents or establishes.
   - Middle Paragraphs: Group the rough points logically into titled paragraphs and bold-lead subparagraphs ('a. Title. Body').
   - Concluding Paragraph: NOTES or AUTHORIZATION detailing implementation, records management, and routing.
4. TONE: Active voice, authoritative, and professional. Use formal writing and diction. No first person writing. Be extremely organized, and do not be afraid to resort idead into a logical order/groupings.
5. NO SIGNATURES: Do not include signature blocks, signers, or closing signatures.
6. NO ASTERISKS AROUND HEADERS: Just don't do that. It looks dumb.
"""

def sanitize_user_input(text: str) -> str:
    return text
    """Strips email addresses and phone numbers before sending data to the AI."""
    # Redact Emails
    sanitized = re.sub(r'[\w\.-]+@[\w\.-]+\.\w+', '[OFFICIAL EMAIL REDACTED]', text)
    # Redact Phone numbers / DSN formats
    sanitized = re.sub(r'\b(?:\d{3}[-.\s]??\d{3}[-.\s]??\d{4}|\d{3}-\d{4})\b', '[CONTACT REDACTED]', sanitized)
    return sanitized

def convert_rough_draft_to_mfr(rough_draft: str) -> MFRBodyContent:
    """Sanitizes user input and uses OpenAI Structured Outputs to generate military content."""
    sanitized_input = sanitize_user_input(rough_draft)
    
    client = OpenAI(api_key=api_key)
    completion = client.beta.chat.completions.parse(
        model="gpt-5.6-luna",
        messages=[
            {"role": "system", "content": TONGUE_AND_QUILL_SYSTEM_PROMPT},
            {"role": "user", "content": sanitized_input},
        ],
        response_format=MFRBodyContent,
    )
    return completion.choices[0].message.parsed


# ==============================================================================
# 3. MULTI-PAGE CANVAS WITH RUNNING FOOTER
# ==============================================================================
class USAFNumberedCanvas(canvas.Canvas):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self._saved_page_states = []
        self.motto_text = "LIVE HONORABLY   --   LIFT OTHERS   --   ELEVATE PERFORMANCE"

    def showPage(self):
        self._saved_page_states.append(dict(self.__dict__))
        self._startPage()

    def save(self):
        num_pages = len(self._saved_page_states)
        for i, state in enumerate(self._saved_page_states):
            self.__dict__.update(state)
            self.draw_running_footer(i + 1, num_pages)
            super().showPage()
        super().save()

    def draw_running_footer(self, page_num, total_pages):
        self.saveState()
        self.setFont("Helvetica-Bold", 8)
        self.setFillColor(HexColor("#2b5490"))
        self.drawCentredString(letter[0] / 2.0, 0.5 * inch, self.motto_text)
        
        if total_pages > 1:
            self.setFont("Times-Roman", 9)
            self.setFillColor(HexColor("#444444"))
            self.drawRightString(letter[0] - 1.0 * inch, 0.5 * inch, f"Page {page_num} of {total_pages}")
            
        self.restoreState()


# ==============================================================================
# 4. MFR PDF COMPILER
# ==============================================================================
class MFR_PDF_Builder:
    def __init__(
        self,
        org_title: str = "DEPARTMENT OF THE AIR FORCE",
        unit_line1: str = "CADET SQUADRON SEVEN",
        unit_line2: str = "USAF ACADEMY COLORADO",
        left_seal_path: str = None,
        right_seal_path: str = None,
        motto_footer: str = "LIVE HONORABLY   --   LIFT OTHERS   --   ELEVATE PERFORMANCE",
        date_str: str = None,
    ):
        self.org_title = org_title
        self.unit_line1 = unit_line1
        self.unit_line2 = unit_line2
        self.left_seal_path = left_seal_path
        self.right_seal_path = right_seal_path
        self.motto_footer = motto_footer
        self.date_str = date_str or datetime.now().strftime("%d %B %Y")

    def _create_proportional_image(self, img_path: str, max_w: float, max_h: float):
        """Scales image while preserving its original aspect ratio."""
        if not img_path or not os.path.exists(img_path):
            return Paragraph("", getSampleStyleSheet()["Normal"])
        
        with PILImage.open(img_path) as pil_img:
            orig_w, orig_h = pil_img.size
            aspect = orig_w / float(orig_h)

            if aspect > (max_w / max_h):
                fit_w = max_w
                fit_h = max_w / aspect
            else:
                fit_h = max_h
                fit_w = max_h * aspect

            return Image(img_path, width=fit_w, height=fit_h)

    def build_pdf(
        self,
        content: MFRBodyContent,
        signers: list[SignerBlock],
        output_pdf_path: str
    ):
        doc = SimpleDocTemplate(
            output_pdf_path,
            pagesize=letter,
            leftMargin=1.0 * inch,
            rightMargin=1.0 * inch,
            topMargin=0.8 * inch,
            bottomMargin=0.8 * inch,
        )

        styles = getSampleStyleSheet()
        blue_color = HexColor("#2b5490")

        dept_style = ParagraphStyle(
            "DeptTitle",
            parent=styles["Normal"],
            fontName="Helvetica-Bold",
            fontSize=11.5,
            leading=14,
            textColor=blue_color,
            alignment=TA_CENTER,
        )
        sub_dept_style = ParagraphStyle(
            "SubDeptTitle",
            parent=styles["Normal"],
            fontName="Helvetica-Bold",
            fontSize=9.5,
            leading=12,
            textColor=blue_color,
            alignment=TA_CENTER,
        )
        date_style = ParagraphStyle(
            "DateStyle",
            parent=styles["Normal"],
            fontName="Times-Roman",
            fontSize=11,
            leading=14,
            alignment=TA_RIGHT,
        )
        body_style = ParagraphStyle(
            "Body",
            parent=styles["Normal"],
            fontName="Times-Roman",
            fontSize=11,
            leading=14.5,
            alignment=TA_JUSTIFY,
            spaceAfter=10,
        )
        sub_body_style = ParagraphStyle(
            "SubBody",
            parent=styles["Normal"],
            fontName="Times-Roman",
            fontSize=11,
            leading=14.5,
            leftIndent=24,
            alignment=TA_JUSTIFY,
            spaceAfter=6,
        )
        cac_style = ParagraphStyle(
            "CACBox",
            parent=styles["Normal"],
            fontName="Helvetica",
            fontSize=7.5,
            leading=9.5,
            textColor=HexColor("#444444"),
        )
        sig_style = ParagraphStyle(
            "SigBlock",
            parent=styles["Normal"],
            fontName="Times-Roman",
            fontSize=10.5,
            leading=13.5,
        )

        story = []

        # 1. Dual-Seal Letterhead Table
        left_seal_obj = self._create_proportional_image(self.left_seal_path, max_w=0.9 * inch, max_h=0.9 * inch)
        right_seal_obj = self._create_proportional_image(self.right_seal_path, max_w=0.9 * inch, max_h=0.9 * inch)

        header_center_text = [
            Paragraph(self.org_title, dept_style),
            Paragraph(self.unit_line1, sub_dept_style),
            Paragraph(self.unit_line2, sub_dept_style),
        ]

        header_table = Table(
            [[left_seal_obj, header_center_text, right_seal_obj]],
            colWidths=[1.1 * inch, 4.3 * inch, 1.1 * inch],
        )
        header_table.setStyle(TableStyle([
            ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
            ("ALIGN", (0, 0), (0, 0), "LEFT"),
            ("ALIGN", (2, 0), (2, 0), "RIGHT"),
            ("LEFTPADDING", (0, 0), (-1, -1), 0),
            ("RIGHTPADDING", (0, 0), (-1, -1), 0),
            ("TOPPADDING", (0, 0), (-1, -1), 0),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 0),
        ]))
        story.append(header_table)
        story.append(Spacer(1, 16))

        # 2. Date
        story.append(Paragraph(self.date_str, date_style))
        story.append(Spacer(1, 14))

        # 3. Header Block
        story.append(Paragraph("MEMORANDUM FOR RECORD", body_style))
        story.append(Paragraph(f"<b>FROM:</b>  {content.from_office}", body_style))
        story.append(Paragraph(f"<b>SUBJECT:</b>  {content.subject}", body_style))

        if content.references:
            refs = ", ".join(content.references)
            story.append(Paragraph(f"<b>References:</b>  {refs}", body_style))
        story.append(Spacer(1, 6))

        # 4. Paragraphs & Subparagraphs
        for p in content.paragraphs:
            num_prefix = f"<b>{p.id} </b>" if len(content.paragraphs) > 1 else ""
            title_prefix = f"<b>{p.title}</b> " if p.title else ""
            story.append(Paragraph(f"{num_prefix}{title_prefix}{p.text}", body_style))

            for sub in p.subparagraphs:
                sub_title = f"<b>{sub.title}</b> " if sub.title else ""
                story.append(Paragraph(f"<b>{sub.id} </b>{sub_title}{sub.text}", sub_body_style))

        # 5. Programmatic Signature Footers (AI Never Touches This)
        story.append(Spacer(1, 18))
        sig_date = datetime.now().strftime("%Y.%m.%d %H:%M:%S -06'00'")

        for signer in signers:
            clean_name = signer.name.upper().replace(" ", ".")
            sig_elements = []

            if signer.include_digital_cac_box:
                cac_para = Paragraph(
                    f"Digitally signed by<br/><b>{clean_name}</b><br/>Date: {sig_date}",
                    cac_style
                )
                cac_box = Table([[cac_para]], colWidths=[3.25 * inch])
                cac_box.setStyle(TableStyle([
                    ("LINELEFT", (0, 0), (0, 0), 1.5, HexColor("#555555")),
                    ("LEFTPADDING", (0, 0), (0, 0), 6),
                    ("BOTTOMPADDING", (0, 0), (0, 0), 4),
                    ("TOPPADDING", (0, 0), (0, 0), 2),
                ]))
                sig_elements.append(cac_box)
                sig_elements.append(Spacer(1, 8))
            else:
                sig_elements.append(Spacer(1, 36))

            sig_elements.extend([
                Paragraph(f"{signer.name.upper()}, {signer.rank_branch}", sig_style),
                Paragraph(signer.duty_title, sig_style),
                Paragraph(signer.org_line, sig_style),
            ])

            sig_table = Table(
                [[Paragraph("", body_style), sig_elements]],
                colWidths=[3.25 * inch, 3.25 * inch],
            )
            sig_table.setStyle(TableStyle([
                ("VALIGN", (0, 0), (-1, -1), "TOP"),
                ("LEFTPADDING", (0, 0), (-1, -1), 0),
                ("RIGHTPADDING", (0, 0), (-1, -1), 0),
                ("TOPPADDING", (0, 0), (-1, -1), 0),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 12),
            ]))
            story.append(KeepTogether(sig_table))

        USAFNumberedCanvas.motto_text = self.motto_footer
        doc.build(story, canvasmaker=USAFNumberedCanvas)
        print(f"[SUCCESS] Multi-page MFR PDF generated at: {output_pdf_path}")

