import logging
from io import BytesIO

from celery import shared_task
from django.conf import settings
from django.core.files.base import ContentFile
from django.utils import timezone

logger = logging.getLogger(__name__)


@shared_task(bind=True, max_retries=3, default_retry_delay=60)
def generate_certificate_pdf(self, certificate_id: int) -> dict:
    """Gera o PDF do certificado e faz upload."""
    from .certificate_generator import CertificateGenerator
    from .models import Certificate

    try:
        certificate = Certificate.objects.select_related(
            "student", "course", "enrollment", "template"
        ).get(id=certificate_id)
    except Certificate.DoesNotExist:
        logger.error("Certificado %s não encontrado.", certificate_id)
        return {"error": "Certificado não encontrado", "certificate_id": certificate_id}

    try:
        generator = CertificateGenerator(certificate)
        pdf_bytes = generator.generate()

        filename = f"certificado_{certificate.certificate_code}.pdf"
        certificate.pdf_file.save(filename, ContentFile(pdf_bytes), save=True)

        logger.info(
            "PDF gerado para certificado %s — %s",
            certificate.certificate_code,
            certificate.student_name,
        )

        from .tasks import notify_certificate_ready
        notify_certificate_ready.delay(certificate.id)

        return {
            "status": "success",
            "certificate_id": certificate_id,
            "code": certificate.certificate_code,
            "pdf_url": certificate.pdf_file.url if certificate.pdf_file else None,
        }

    except Exception as exc:
        logger.exception("Erro ao gerar PDF do certificado %s: %s", certificate_id, exc)
        raise self.retry(exc=exc)


@shared_task(bind=True, max_retries=3, default_retry_delay=120)
def revoke_certificate(self, certificate_id: int, reason: str = "") -> dict:
    """Revoga um certificado."""
    from django.contrib.auth import get_user_model

    from .models import Certificate

    try:
        certificate = Certificate.objects.get(id=certificate_id)
    except Certificate.DoesNotExist:
        logger.error("Certificado %s não encontrado.", certificate_id)
        return {"error": "Certificado não encontrado", "certificate_id": certificate_id}

    try:
        certificate.revoke(reason=reason)
        logger.info("Certificado %s revogado.", certificate.certificate_code)
        return {
            "status": "success",
            "certificate_id": certificate_id,
            "is_revoked": True,
        }
    except Exception as exc:
        logger.exception("Erro ao revogar certificado %s: %s", certificate_id, exc)
        raise self.retry(exc=exc)


@shared_task
def notify_certificate_ready(certificate_id: int) -> dict:
    """Notifica o estudante que o certificado está pronto."""
    from django.contrib.auth import get_user_model
    from django.core.mail import send_mail

    from .models import Certificate

    try:
        certificate = Certificate.objects.select_related("student").get(id=certificate_id)
    except Certificate.DoesNotExist:
        logger.error("Certificado %s não encontrado para notificação.", certificate_id)
        return {"error": "Certificado não encontrado"}

    try:
        subject = "O seu certificado BissauCursos está pronto!"
        message = (
            f"Olá {certificate.student_name},\n\n"
            f"O seu certificado do curso \"{certificate.course_name}\" já está disponível.\n\n"
            f"Código de verificação: {certificate.certificate_code}\n"
            f"URL de verificação: {certificate.verification_url}\n\n"
            f"Pode descarregar o PDF na sua área de estudante.\n\n"
            f"Com os melhores cumprimentos,\n"
            f"Equipa BissauCursos"
        )
        send_mail(
            subject,
            message,
            settings.DEFAULT_FROM_EMAIL,
            [certificate.student.email],
            fail_silently=False,
        )
        logger.info("Notificação enviada para %s", certificate.student.email)
        return {"status": "success", "notified": certificate.student.email}

    except Exception as exc:
        logger.exception("Erro ao notificar certificado %s: %s", certificate_id, exc)
        return {"error": str(exc), "certificate_id": certificate_id}
