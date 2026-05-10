import logging
from decimal import Decimal

from celery import shared_task
from django.db.models import Avg, Count, Q
from django.utils import timezone

from .models import Course, Enrollment, Lesson, Review

logger = logging.getLogger(__name__)


@shared_task(bind=True, max_retries=3, default_retry_delay=60)
def update_course_stats(self, course_id: int) -> dict:
    """
    Actualiza todas as estatísticas de um curso.
    Task executada assincronamente via Celery.
    """
    try:
        course = Course.objects.get(id=course_id)
    except Course.DoesNotExist:
        logger.error("Curso %s não encontrado para actualização de stats.", course_id)
        return {"error": "Curso não encontrado", "course_id": course_id}

    try:
        enrollment_stats = Enrollment.objects.filter(course=course).aggregate(
            total=Count("id"),
            completed=Count("id", filter=Q(is_completed=True)),
        )
        course.total_enrollments = enrollment_stats["total"] or 0

        review_stats = Review.objects.filter(
            course=course, is_approved=True
        ).aggregate(
            avg_rating=Avg("rating"),
            total=Count("id"),
        )
        course.average_rating = review_stats["avg_rating"] or Decimal("0.00")
        course.total_reviews = review_stats["total"] or 0

        module_count = course.modules.count()
        lesson_count = Lesson.objects.filter(
            module__course=course, is_published=True
        ).count()
        course.total_modules = module_count
        course.total_lessons = lesson_count

        course.save(
            update_fields=[
                "total_enrollments",
                "average_rating",
                "total_reviews",
                "total_modules",
                "total_lessons",
            ]
        )

        logger.info(
            "Stats actualizados para o curso %s: %d inscrições, %.2f rating",
            course.title,
            course.total_enrollments,
            course.average_rating,
        )

        return {
            "status": "success",
            "course_id": course_id,
            "total_enrollments": course.total_enrollments,
            "average_rating": float(course.average_rating),
            "total_reviews": course.total_reviews,
        }

    except Exception as exc:
        logger.exception(
            "Erro ao actualizar stats do curso %s: %s", course_id, exc
        )
        raise self.retry(exc=exc)


@shared_task(bind=True, max_retries=3, default_retry_delay=120)
def generate_course_certificate(self, enrollment_id: int) -> dict:
    """
    Gera o certificado de conclusão para uma inscrição.
    Marca a inscrição como certificado gerado e prepara os dados
    para o sistema de certificados.
    """
    try:
        enrollment = Enrollment.objects.select_related(
            "student", "course"
        ).get(id=enrollment_id)
    except Enrollment.DoesNotExist:
        logger.error(
            "Inscrição %s não encontrada para geração de certificado.",
            enrollment_id,
        )
        return {"error": "Inscrição não encontrada", "enrollment_id": enrollment_id}

    if not enrollment.is_completed:
        logger.warning(
            "Curso %s do estudante %s não está concluído.",
            enrollment.course.title,
            enrollment.student.full_name,
        )
        return {
            "error": "Curso ainda não foi concluído",
            "enrollment_id": enrollment_id,
        }

    try:
        enrollment.certificate_generated = True
        enrollment.save(update_fields=["certificate_generated"])

        # Pontos XP por conclusão
        enrollment.student.add_xp(50)

        logger.info(
            "Certificado gerado para %s no curso %s",
            enrollment.student.full_name,
            enrollment.course.title,
        )

        # TODO: Integrar com o app de certificados para gerar o PDF
        # from apps.certificates.tasks import generate_certificate_pdf
        # generate_certificate_pdf.delay(enrollment.id)

        return {
            "status": "success",
            "enrollment_id": enrollment_id,
            "student": enrollment.student.full_name,
            "course": enrollment.course.title,
            "certificate_generated": True,
        }

    except Exception as exc:
        logger.exception(
            "Erro ao gerar certificado para inscrição %s: %s",
            enrollment_id,
            exc,
        )
        raise self.retry(exc=exc)
