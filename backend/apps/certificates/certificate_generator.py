import io
import logging
import uuid
from datetime import date
from decimal import Decimal
from typing import Any

from django.conf import settings
from django.utils import timezone
from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_RIGHT
from reportlab.lib.pagesizes import landscape, A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import cm, mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import (
    Frame,
    Image,
    PageTemplate,
    Paragraph,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
)

try:
    import qrcode
    from qrcode.image.pil import PilImage
    QR_AVAILABLE = True
except ImportError:
    QR_AVAILABLE = False

logger = logging.getLogger(__name__)


class CertificateGenerator:
    """Serviço de geração de PDF de certificados com design inspirado na Guiné-Bissau."""

    def __init__(self, certificate) -> None:
        self.certificate = certificate
        self.template = certificate.template

    def generate(self) -> bytes:
        """Gera o PDF do certificado e retorna os bytes."""
        buffer = io.BytesIO()
        page_size = landscape(A4)
        doc = SimpleDocTemplate(
            buffer,
            pagesize=page_size,
            topMargin=1.5 * cm,
            bottomMargin=1.5 * cm,
            leftMargin=2 * cm,
            rightMargin=2 * cm,
        )

        story = self._build_story()
        doc.build(story)
        buffer.seek(0)
        return buffer.getvalue()

    def _build_story(self) -> list:
        """Constrói os elementos do PDF."""
        story = []
        page_width, page_height = landscape(A4)

        primary = self._parse_color(self.template.primary_color if self.template else "#006b3e")
        secondary = self._parse_color(self.template.secondary_color if self.template else "#fcd116")
        gold = colors.HexColor("#c9a84c")

        story.append(Spacer(1, 1 * cm))

        data = [[self._build_header_table(primary, gold)]]
        header_table = Table(
            data,
            colWidths=[page_width - 4 * cm],
            rowHeights=[3.5 * cm],
        )
        header_table.setStyle(TableStyle([
            ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
            ("LEFTPADDING", (0, 0), (-1, -1), 0),
            ("RIGHTPADDING", (0, 0), (-1, -1), 0),
            ("TOPPADDING", (0, 0), (-1, -1), 0),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 0),
        ]))
        story.append(header_table)

        story.append(Spacer(1, 0.5 * cm))

        title = self._build_title(primary, gold)
        story.append(title)

        story.append(Spacer(1, 0.8 * cm))

        body = self._build_body(primary, gold)
        story.append(body)

        story.append(Spacer(1, 1.5 * cm))

        footer = self._build_footer(primary)
        story.append(footer)

        story.append(Spacer(1, 0.5 * cm))

        if QR_AVAILABLE:
            qr = self._generate_qr_code()
            if qr:
                story.append(Spacer(1, 0.3 * cm))
                qr_data = [[qr]]
                qr_table = Table(qr_data, colWidths=[1.5 * cm])
                qr_table.setStyle(TableStyle([
                    ("ALIGN", (0, 0), (-1, -1), "CENTER"),
                    ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
                ]))
                story.append(qr_table)

        return story

    def _build_header_table(self, primary: colors.Color, gold: colors.Color) -> Table:
        """Cria o cabeçalho com nome da instituição e logótipo."""
        cell_data = []

        cell_data.append(Paragraph(
            "<b>BissauCursos</b>",
            ParagraphStyle(
                "HeaderTitle",
                fontName="Helvetica-Bold",
                fontSize=18,
                textColor=primary,
                alignment=TA_CENTER,
                spaceAfter=2,
            ),
        ))
        cell_data.append(Paragraph(
            "Plataforma de Ensino da Língua Guineense",
            ParagraphStyle(
                "HeaderSub",
                fontName="Helvetica",
                fontSize=10,
                textColor=colors.HexColor("#666666"),
                alignment=TA_CENTER,
            ),
        ))

        return Table(
            [[cell_data]],
            colWidths=[20 * cm],
            rowHeights=[3 * cm],
        )

    def _build_title(self, primary: colors.Color, gold: colors.Color) -> Table:
        """Cria o título central do certificado."""
        styles = getSampleStyleSheet()

        title_style = ParagraphStyle(
            "CertTitle",
            parent=styles["Title"],
            fontName="Helvetica-Bold",
            fontSize=28,
            textColor=primary,
            alignment=TA_CENTER,
            spaceAfter=6,
            spaceBefore=6,
        )
        subtitle_style = ParagraphStyle(
            "CertSubtitle",
            fontName="Helvetica",
            fontSize=14,
            textColor=colors.HexColor("#555555"),
            alignment=TA_CENTER,
            spaceAfter=4,
        )

        title_text = self.certificate.student_name or self.certificate.student.full_name
        course_text = self.certificate.course_name or self.certificate.course.title
        hours_text = self.certificate.course_hours or self.certificate.course.duration_hours

        content = [
            [Paragraph("CERTIFICADO DE CONCLUSÃO", title_style)],
            [Spacer(1, 0.3 * cm)],
            [Paragraph(
                f"Conferimos a <b>{title_text}</b>",
                ParagraphStyle(
                    "CertBody",
                    fontName="Helvetica",
                    fontSize=13,
                    textColor=colors.HexColor("#333333"),
                    alignment=TA_CENTER,
                ),
            )],
            [Spacer(1, 0.2 * cm)],
            [Paragraph(
                f"por ter concluído com aproveitamento o curso",
                ParagraphStyle(
                    "CertBody2",
                    fontName="Helvetica",
                    fontSize=12,
                    textColor=colors.HexColor("#333333"),
                    alignment=TA_CENTER,
                ),
            )],
            [Spacer(1, 0.3 * cm)],
            [Paragraph(
                f"<b>{course_text}</b>",
                ParagraphStyle(
                    "CourseTitle",
                    fontName="Helvetica-Bold",
                    fontSize=22,
                    textColor=primary,
                    alignment=TA_CENTER,
                    spaceAfter=6,
                ),
            )],
            [Spacer(1, 0.2 * cm)],
            [Paragraph(
                f"Carga horária: {hours_text} horas  |  Data de conclusão: {self.certificate.completion_date}",
                ParagraphStyle(
                    "CertInfo",
                    fontName="Helvetica",
                    fontSize=11,
                    textColor=colors.HexColor("#555555"),
                    alignment=TA_CENTER,
                ),
            )],
        ]

        if self.certificate.grade is not None:
            content.append([Spacer(1, 0.1 * cm)])
            content.append([Paragraph(
                f"Classificação: <b>{self.certificate.grade}%</b>",
                ParagraphStyle(
                    "CertGrade",
                    fontName="Helvetica",
                    fontSize=11,
                    textColor=primary,
                    alignment=TA_CENTER,
                ),
            )])

        return Table(
            content,
            colWidths=[22 * cm],
        )

    def _build_body(self, primary: colors.Color, gold: colors.Color) -> Table:
        """Cria o corpo decorativo com elementos de design guineense."""
        page_width, _ = landscape(A4)

        decorative_line = (
            f'<font color="{self.template.primary_color if self.template else "#006b3e"}">'
            f'{"━" * 80}'
            f'</font>'
        )

        body_style = ParagraphStyle(
            "BodyText",
            fontName="Helvetica",
            fontSize=10,
            textColor=colors.HexColor("#444444"),
            alignment=TA_CENTER,
            leading=16,
        )

        content = [
            [Paragraph(decorative_line, body_style)],
            [Spacer(1, 0.3 * cm)],
            [Paragraph(
                "Este certificado é válido e pode ser verificado através do código único abaixo.",
                body_style,
            )],
            [Spacer(1, 0.2 * cm)],
            [Paragraph(
                f'<font size="14" color="{self.template.primary_color if self.template else "#006b3e"}">'
                f'<b>Código: {self.certificate.certificate_code}</b>'
                f'</font>',
                ParagraphStyle(
                    "CodeStyle",
                    fontName="Helvetica-Bold",
                    fontSize=14,
                    textColor=primary,
                    alignment=TA_CENTER,
                ),
            )],
            [Spacer(1, 0.2 * cm)],
            [Paragraph(
                f'<font size="9" color="#888888">{self.certificate.verification_url}</font>',
                ParagraphStyle(
                    "UrlStyle",
                    fontName="Helvetica",
                    fontSize=9,
                    textColor=colors.HexColor("#888888"),
                    alignment=TA_CENTER,
                ),
            )],
        ]

        return Table(
            content,
            colWidths=[22 * cm],
        )

    def _build_footer(self, primary: colors.Color) -> Table:
        """Cria o rodapé com assinaturas e data."""
        from django.utils import timezone
        today = timezone.now().date()

        left = Paragraph(
            f"<b>Data de emissão:</b><br/>{self.certificate.issue_date}",
            ParagraphStyle(
                "FooterLeft",
                fontName="Helvetica",
                fontSize=9,
                textColor=colors.HexColor("#666666"),
                alignment=TA_LEFT,
            ),
        )
        center = Paragraph(
            f"<b>BissauCursos</b><br/>{today.year}",
            ParagraphStyle(
                "FooterCenter",
                fontName="Helvetica",
                fontSize=9,
                textColor=primary,
                alignment=TA_CENTER,
            ),
        )
        right = Paragraph(
            f"<b>Plataforma:</b><br/>bissaucursos.com",
            ParagraphStyle(
                "FooterRight",
                fontName="Helvetica",
                fontSize=9,
                textColor=colors.HexColor("#666666"),
                alignment=TA_RIGHT,
            ),
        )

        return Table(
            [[left, center, right]],
            colWidths=[7 * cm, 8 * cm, 7 * cm],
            rowHeights=[1.5 * cm],
        )

    def _generate_qr_code(self) -> Any:
        """Gera um código QR para a URL de verificação."""
        if not QR_AVAILABLE:
            return None
        try:
            qr = qrcode.QRCode(
                version=1,
                error_correction=qrcode.constants.ERROR_CORRECT_M,
                box_size=4,
                border=2,
            )
            qr.add_data(self.certificate.verification_url)
            qr.make(fit=True)
            img = qr.make_image(fill_color="black", back_color="white")
            buf = io.BytesIO()
            img.save(buf, format="PNG")
            buf.seek(0)
            return Image(buf, width=1.2 * cm, height=1.2 * cm)
        except Exception as exc:
            logger.warning("Erro ao gerar QR code: %s", exc)
            return None

    def _parse_color(self, hex_color: str) -> colors.Color:
        """Converte cor hex (#XXX) para objeto de cor ReportLab."""
        hex_color = hex_color.lstrip("#")
        if len(hex_color) == 3:
            hex_color = "".join(c * 2 for c in hex_color)
        return colors.HexColor(f"#{hex_color}")
